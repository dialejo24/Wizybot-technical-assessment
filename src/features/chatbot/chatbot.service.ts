import { Injectable, Logger } from '@nestjs/common';
import { OpenAiClient } from '../../core/openai/openai.client';
import { ToolExecutorService } from './tools/tool-executor.service';
import { CHATBOT_TOOLS } from './tools/tool-definition';
import { ChatCompletionMessageParam } from 'openai/resources';
import { randomUUID } from 'crypto';
import { ChatResponseDto } from './dto/chat-response.dto';

@Injectable()
export class ChatbotService {
  private readonly logger = new Logger(ChatbotService.name);

  // In-memory session store: sessionId → conversation history
  private readonly sessions = new Map<string, ChatCompletionMessageParam[]>();

  private readonly systemPrompt =
    'You are a helpful customer support and sales assistant for an online store. ' +
  'You help users find products and get pricing information. ' +
  'Always be friendly and concise. When showing products, include their price and URL. ' +
  'You must ONLY answer questions related to products, shopping, and currency conversion. ' +
  'If the user asks about anything unrelated to these topics — such as programming, ' +
  'general knowledge, math, or any other subject — politely decline and remind them ' +
  'that you are a shopping assistant. Do not answer off-topic questions under any circumstance.';

  constructor(
    private readonly openAiClient: OpenAiClient,
    private readonly toolExecutorService: ToolExecutorService,
  ) {}

  /**
   * Processes a user message maintaining conversation history per session.
   * If no sessionId is provided, a new session is created.
   * @param userMessage - The raw user enquiry
   * @param sessionId - Optional session ID for conversation continuity
   * @returns The chatbot response and the sessionId to use in the next request
   */
  async processMessage(
    userMessage: string,
    sessionId?: string,
  ): Promise<ChatResponseDto> {
    // Resolve session: use existing or create a new one
    const resolvedSessionId = sessionId ?? randomUUID();
    const history = this.getOrCreateSession(resolvedSessionId);

    this.logger.log(
      `Session: "${resolvedSessionId}" | Message: "${userMessage}"`,
    );

    // Append the new user message to the session history
    history.push({ role: 'user', content: userMessage });

    // Build the full message list: system prompt + conversation history
    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: this.systemPrompt },
      ...history,
    ];

    // ── STEP 1: First call to OpenAI
    const firstResponse = await this.openAiClient.chat(messages, CHATBOT_TOOLS);

    // If OpenAI didn't request a tool, return its response directly
    if (!firstResponse.tool_calls || firstResponse.tool_calls.length === 0) {
      this.logger.log('No tool call requested — returning direct response');
      const content = firstResponse.content ?? 'Sorry, I could not process your request.';

      // Save assistant response to history
      history.push({ role: 'assistant', content });

      return { response: content, sessionId: resolvedSessionId };
    }

    // ── STEP 2: Execute the tool OpenAI requested
    const toolCall = firstResponse.tool_calls.find(
      (tc) => tc.type === 'function',
    );

    if (!toolCall) {
      return {
        response: 'Sorry, I could not process your request.',
        sessionId: resolvedSessionId,
      };
    }

    const toolArgs = JSON.parse(toolCall.function.arguments);
    const toolResult = await this.toolExecutorService.execute(
      toolCall.function.name,
      toolArgs,
    );

    // ── STEP 3: Second call to OpenAI with the tool result
    const finalResponse = await this.openAiClient.chat(
      [
        ...messages,
        firstResponse,
        {
          role: 'tool',
          tool_call_id: toolCall.id,
          content: toolResult,
        },
      ],
      CHATBOT_TOOLS,
    );

    const content =
      finalResponse.content ?? 'Sorry, I could not generate a response.';

    // Save the full exchange to history: assistant tool call + tool result + final response
    history.push(firstResponse);
    history.push({ role: 'tool', tool_call_id: toolCall.id, content: toolResult });
    history.push({ role: 'assistant', content });

    this.logger.log(`Final response generated for session: "${resolvedSessionId}"`);

    return { response: content, sessionId: resolvedSessionId };
  }

  /**
   * Returns the existing session history or creates a new empty one.
   * @param sessionId - The session identifier
   */
  private getOrCreateSession(
    sessionId: string,
  ): ChatCompletionMessageParam[] {
    if (!this.sessions.has(sessionId)) {
      this.logger.log(`Creating new session: "${sessionId}"`);
      this.sessions.set(sessionId, []);
    }
    return this.sessions.get(sessionId)!;
  }
}