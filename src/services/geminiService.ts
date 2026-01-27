import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from '@google/generative-ai';
import Constants from 'expo-constants';

// Get API key from app config (embedded at build time from .env or EAS secrets)
 
const API_KEY =
  Constants.expoConfig?.extra?.geminiApiKey ||
  (Constants as any).manifest2?.extra?.expoClient?.extra?.geminiApiKey ||
  (Constants as any).manifest2?.extra?.eas?.extra?.geminiApiKey;

// Lazy initialization - only create when API key is available
let genAI: GoogleGenerativeAI | null = null;

// Store abort controller for cancellation
let requestController: AbortController | null = null;

const getGenAI = () => {
  if (!API_KEY) {
    throw new Error(
      'GEMINI_API_KEY is not configured. ' +
      'Please set it in EAS Build via secrets or in app.config.ts under extra.geminiApiKey. ' +
      'Do not use .env for sensitive API keys as they will be embedded in the APK.'
    );
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(API_KEY);
  }
  return genAI;
};

const getModel = () => {
  const ai = getGenAI();
  return ai.getGenerativeModel({
    model: "gemini-2.5-flash-lite", 
    safetySettings: [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
    ],
  });
};

export async function generateWorkoutSuggestion(prompt: string): Promise<string> {
  try {
    // Cancel previous request if still pending
    if (requestController) {
      requestController.abort();
    }
    
    requestController = new AbortController();
    
    const model = getModel();
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    // Don't log abort errors
    if (error?.name !== 'AbortError') {
      console.error("Gemini Error:", error);
    }
    
    if (error?.name === 'AbortError') {
      return ""; // Silent cancellation
    }
    
    if (error.message?.includes('GEMINI_API_KEY is not configured')) {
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
