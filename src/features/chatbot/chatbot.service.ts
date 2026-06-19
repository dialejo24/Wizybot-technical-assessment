import { Injectable, Logger } from '@nestjs/common';
import { OpenAiClient } from '../../core/openai/openai.client';
import { ToolExecutorService } from './tools/tool-executor.service';
import { CHATBOT_TOOLS } from './tools/tool-definition';
import { ChatCompletionMessageParam } from 'openai/resources';

@Injectable()
export class ChatbotService {
  private readonly logger = new Logger(ChatbotService.name);

  // System prompt that defines the chatbot's personality and behavior
  private readonly systemPrompt =
    'You are a helpful customer support and sales assistant. ' +
    'You help users find products and get pricing information. ' +
    'Always be friendly and concise. When showing products, include their price and URL.';

  constructor(
    private readonly openAiClient: OpenAiClient,
    private readonly toolExecutorService: ToolExecutorService,
  ) {}

  /**
   * Processes a user message through the OpenAI Function Calling pipeline:
   *
   * Step 1 — First call: OpenAI receives the user message and available tools,
   *           and decides which tool to use and with what arguments.
   * Step 2 — Tool execution: the requested tool runs locally and returns a result.
   * Step 3 — Second call: OpenAI receives the tool result and generates
   *           a final natural language response for the user.
   *
   * @param userMessage - The raw user enquiry
   * @returns The final natural language response
   */
  async processMessage(userMessage: string): Promise<string> {
    this.logger.log(`Processing message: "${userMessage}"`);

    // Build initial conversation with system context and user message
    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: this.systemPrompt },
      { role: 'user', content: userMessage },
    ];

    // STEP 1: First call to OpenAI
    const firstResponse = await this.openAiClient.chat(messages, CHATBOT_TOOLS);

    // If OpenAI didn't request a tool, return its response directly
    if (!firstResponse.tool_calls || firstResponse.tool_calls.length === 0) {
      this.logger.log('No tool call requested — returning direct response');
      return firstResponse.content ?? 'Sorry, I could not process your request.';
    }

    // STEP 2: Execute the tool OpenAI requested
    const toolCall = firstResponse.tool_calls[0] as {
        id: string;
        function: {
            name: string;
            arguments: string;
        };
    };
    const toolArgs = JSON.parse(toolCall.function.arguments);
    const toolResult = await this.toolExecutorService.execute(
      toolCall.function.name,
      toolArgs,
    );

    // STEP 3: Second call to OpenAI with the tool result
    const finalResponse = await this.openAiClient.chat(
      [
        ...messages,
        firstResponse,                          // assistant message with tool_call
        {
          role: 'tool',
          tool_call_id: toolCall.id,
          content: toolResult,                  // result of the tool execution
        },
      ],
      CHATBOT_TOOLS,
    );

    this.logger.log('Final response generated successfully');

    return finalResponse.content ?? 'Sorry, I could not generate a response.';
  }
}