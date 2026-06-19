import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import {
  ChatCompletionMessageParam,
  ChatCompletionTool,
  ChatCompletionMessage,
} from 'openai/resources';

/**
 * HTTP client responsible solely for communicating with the OpenAI Chat Completion API.
 * Knows nothing about tools, business logic, or the pipeline flow.
 */
@Injectable()
export class OpenAiClient {
  private readonly logger = new Logger(OpenAiClient.name);
  private readonly client: OpenAI;
  private readonly model = 'gpt-4o-mini';

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('openai.apiKey');
    // Guard: fail fast if the API key is missing
    if (!apiKey) {
      throw new Error(
        'OpenAI API key is missing. Make sure OPENAI_API_KEY is set in your .env file.',
      );
    }
    this.client = new OpenAI({
      apiKey,
    });
  }

  /**
   * Sends a list of messages to OpenAI and returns the assistant's response.
   * @param messages - Full conversation history
   * @param tools - Available tools OpenAI can choose to call
   */
  async chat(
    messages: ChatCompletionMessageParam[],
    tools: ChatCompletionTool[],
  ): Promise<ChatCompletionMessage> {
    this.logger.log(`Sending ${messages.length} messages to OpenAI`);

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages,
      tools,
      tool_choice: 'auto',
    });

    return response.choices[0].message;
  }
}