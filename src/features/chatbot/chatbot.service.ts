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
  ) { }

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

    const MAX_ITERATIONS = 5;
    let iteration = 0;

    while (iteration < MAX_ITERATIONS) {
      iteration++;
      this.logger.log(`Agentic loop iteration: ${iteration}`);

      const response = await this.openAiClient.chat(messages, CHATBOT_TOOLS);

      // No tool calls — final response reached
      if (!response.tool_calls || response.tool_calls.length === 0) {
        const content = response.content ?? 'Sorry, I could not process your request.';
        history.push({ role: 'assistant', content });
        this.logger.log(`Final response generated after ${iteration} iteration(s)`);
        return { response: content, sessionId: resolvedSessionId };
      }

      // Append assistant message with tool calls to messages and history
      messages.push(response);
      history.push(response);

      // Execute all requested tool calls and collect results
      const toolResults: { toolCallId: string; result: string }[] = [];

      for (const toolCall of response.tool_calls) {
        if (toolCall.type !== 'function') continue;

        const toolArgs = JSON.parse(toolCall.function.arguments);
        this.logger.log(
          `Executing tool: "${toolCall.function.name}" with args: ${JSON.stringify(toolArgs)}`,
        );

        const result = await this.toolExecutorService.execute(
          toolCall.function.name,
          toolArgs,
        );

        toolResults.push({ toolCallId: toolCall.id, result });
      }

      // Append tool results to messages and history
      for (const { toolCallId, result } of toolResults) {
        const toolMessage: ChatCompletionMessageParam = {
          role: 'tool',
          tool_call_id: toolCallId,
          content: result,
        };
        messages.push(toolMessage);
        history.push(toolMessage);
      }
    }

    this.logger.warn(`Max iterations (${MAX_ITERATIONS}) reached for session: "${resolvedSessionId}"`);
    return {
      response: 'Sorry, I could not complete your request. Please try again.',
      sessionId: resolvedSessionId,
    };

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