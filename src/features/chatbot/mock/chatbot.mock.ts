// Mock OpenAI response with no tool call (direct response)
export const mockDirectResponse = {
  content: 'Here are some phones for you!',
  tool_calls: null,
};

// Mock OpenAI response requesting a tool call
export const mockToolCallResponse = {
  content: null,
  tool_calls: [
    {
      id: 'call_abc123',
      type: 'function',
      function: {
        name: 'searchProducts',
        arguments: JSON.stringify({ query: 'phone' }),
      },
    },
  ],
};

// Mock final OpenAI response after tool result is provided
export const mockFinalResponse = {
  content: 'I found these phones for you: iPhone 12 at $900.',
  tool_calls: null,
};