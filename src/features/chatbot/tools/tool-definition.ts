import { ChatCompletionTool } from 'openai/resources';

/**
 * Defines the tools available to the chatbot.
 * OpenAI reads these definitions to decide which tool
 * to call and with what parameters.
 * Adding a new tool only requires adding a new entry here
 * and handling it in ToolExecutorService.
 */
export const CHATBOT_TOOLS: ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'searchProducts',
      description:
        'Searches for products related to the user enquiry. ' +
        'Returns up to 2 relevant products with title, price, variants and URL.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description:
              'The search term to find relevant products, e.g. "phone", "watch", "gift for dad"',
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'convertCurrencies',
      description:
        'Converts a monetary amount from one currency to another using real-time exchange rates.',
      parameters: {
        type: 'object',
        properties: {
          amount: {
            type: 'number',
            description: 'The amount to convert, e.g. 350',
          },
          fromCurrency: {
            type: 'string',
            description: 'The source currency code, e.g. "USD", "EUR"',
          },
          toCurrency: {
            type: 'string',
            description: 'The target currency code, e.g. "EUR", "CAD"',
          },
        },
        required: ['amount', 'fromCurrency', 'toCurrency'],
      },
    },
  },
];