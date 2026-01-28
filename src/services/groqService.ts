import Constants from 'expo-constants';

// Get API key from app config (embedded at build time from .env or EAS secrets)
const API_KEY =
  Constants.expoConfig?.extra?.groqApiKey ||
  (Constants as any).manifest2?.extra?.expoClient?.extra?.groqApiKey ||
  (Constants as any).manifest2?.extra?.eas?.extra?.groqApiKey;

// Lazy initialization
let requestController: AbortController | null = null;

const getGroqClient = () => {
  if (!API_KEY) {
    throw new Error(
      'GROQ_API_KEY is not configured. ' +
      'Please set it in EAS Build via secrets or in app.config.ts under extra.groqApiKey. ' +
      'Do not use .env for sensitive API keys as they will be embedded in the APK.'
    );
  }
  return API_KEY;
};

export async function generateWorkoutSuggestion(prompt: string): Promise<string> {
  try {
    // Cancel previous request if still pending
    if (requestController) {
      requestController.abort();
    }

    requestController = new AbortController();

    const apiKey = getGroqClient();

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful fitness coach assistant.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2048,
        stream: false,
      }),
      signal: requestController.signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Handle rate limiting
      if (response.status === 429) {
        return "⏱️ API rate limit reached. Please wait a moment and try again.";
      }
      
      // Handle authentication errors
      if (response.status === 401) {
        return "⚠️ AI chatbot is not configured yet. Please contact the developer to set up the API key.";
      }

      // Log the detailed error for debugging
      console.error('Groq API error details:', errorData);
      
      throw new Error(`Groq API error: ${response.status} - ${errorData?.error?.message || response.statusText}`);
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid response format from Groq API');
    }

    return data.choices[0].message.content;
  } catch (error: any) {
    // Don't log abort errors
    if (error?.name !== 'AbortError') {
      console.error("Groq Error:", error);
    }

    if (error?.name === 'AbortError') {
      return ""; // Silent cancellation
    }

    if (error.message?.includes('GROQ_API_KEY is not configured')) {
      return "⚠️ AI chatbot is not configured yet. Please contact the developer to set up the API key.";
    }

    // Detect offline errors
    if (error.message?.includes('Network') || error.message?.includes('fetch')) {
      return "📡 No internet connection. Please check your network and try again.";
    }

    return "I'm having trouble connecting to my fitness brain right now. Try again in a second!";
  } finally {
    requestController = null;
  }
}

export function cancelGenerateRequest() {
  if (requestController) {
    requestController.abort();
    requestController = null;
  }
}
