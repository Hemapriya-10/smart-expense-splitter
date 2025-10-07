const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export const categorizeExpense = async (title: string, notes?: string): Promise<string> => {
  if (!OPENAI_API_KEY || OPENAI_API_KEY.trim() === '') {
    return 'Uncategorized';
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that categorizes expenses. Respond with only one word from these categories: Food, Travel, Rent, Utilities, Entertainment, Shopping, Healthcare, Education, Other.'
          },
          {
            role: 'user',
            content: `Categorize this expense: "${title}"${notes ? ` Notes: ${notes}` : ''}`
          }
        ],
        temperature: 0.3,
        max_tokens: 10
      })
    });

    if (!response.ok) {
      console.error('OpenAI API error:', response.statusText);
      return 'Uncategorized';
    }

    const data = await response.json();
    return data.choices[0]?.message?.content?.trim() || 'Uncategorized';
  } catch (error) {
    console.error('Failed to categorize expense:', error);
    return 'Uncategorized';
  }
};
