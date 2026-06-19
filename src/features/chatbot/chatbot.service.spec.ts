import { Test, TestingModule } from '@nestjs/testing';
import { ChatbotService } from './chatbot.service';
import { OpenAiClient } from '../../core/openai/openai.client';
import { ToolExecutorService } from './tools/tool-executor.service';
import { mockDirectResponse, mockToolCallResponse, mockFinalResponse } from './mock/chatbot.mock';

describe('ChatbotService', () => {
  let service: ChatbotService;
  let openAiClient: jest.Mocked<OpenAiClient>;
  let toolExecutorService: jest.Mocked<ToolExecutorService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatbotService,
        {
          provide: OpenAiClient,
          useValue: {
            chat: jest.fn(),
          },
        },
        {
          provide: ToolExecutorService,
          useValue: {
            execute: jest.fn().mockResolvedValue(
              JSON.stringify([{ title: 'iPhone 12', price: '900.0 USD' }]),
            ),
          },
        },
      ],
    }).compile();

    service = module.get<ChatbotService>(ChatbotService);
    openAiClient = module.get(OpenAiClient);
    toolExecutorService = module.get(ToolExecutorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processMessage', () => {
    it('should return a direct response when no tool call is needed', async () => {
      openAiClient.chat.mockResolvedValueOnce(mockDirectResponse as any);

      const result = await service.processMessage('Hello!');

      expect(result.response).toBe('Here are some phones for you!');
      expect(result.sessionId).toBeDefined();
    });

    it('should execute a tool and return the final response', async () => {
      // First call returns tool call, second call returns final response
      openAiClient.chat
        .mockResolvedValueOnce(mockToolCallResponse as any)
        .mockResolvedValueOnce(mockFinalResponse as any);

      const result = await service.processMessage('I am looking for a phone');

      expect(toolExecutorService.execute).toHaveBeenCalledWith('searchProducts', {
        query: 'phone',
      });
      expect(result.response).toBe('I found these phones for you: iPhone 12 at $900.');
    });

    it('should create a new session when no sessionId is provided', async () => {
      openAiClient.chat.mockResolvedValueOnce(mockDirectResponse as any);

      const result = await service.processMessage('Hello!');

      expect(result.sessionId).toBeDefined();
      expect(typeof result.sessionId).toBe('string');
    });

    it('should maintain conversation history across messages in the same session', async () => {
      openAiClient.chat.mockResolvedValue(mockDirectResponse as any);

      const first = await service.processMessage('I need a phone');
      const second = await service.processMessage('What colors does it have?', first.sessionId);

      // Same session ID should be returned
      expect(second.sessionId).toBe(first.sessionId);

      // Second call should include more messages (history)
      const firstCallMessages = openAiClient.chat.mock.calls[0][0];
      const secondCallMessages = openAiClient.chat.mock.calls[1][0];
      expect(secondCallMessages.length).toBeGreaterThan(firstCallMessages.length);
    });

    it('should return a fallback message if OpenAI returns no content', async () => {
      openAiClient.chat.mockResolvedValueOnce({
        content: null,
        tool_calls: null,
      } as any);

      const result = await service.processMessage('Hello!');
      expect(result.response).toBe('Sorry, I could not process your request.');
    });
  });
});