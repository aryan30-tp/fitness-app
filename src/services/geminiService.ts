import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from '@google/generative-ai';
import { GoogleGenAI } from '@google/genai';
import Constants from 'expo-constants';

// Get API key from app config (set via EAS Build secrets)
// Fallback: directly use the key if app.config extra isn't available at runtime
const API_KEY =
  Constants.expoConfig?.extra?.geminiApiKey ||
  // Fallback for runtime environments where expoConfig is undefined
  // (manifest2 is used in production builds)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (Constants as any).manifest2?.extra?.expoClient?.extra?.geminiApiKey ||
  (Constants as any).manifest2?.extra?.eas?.extra?.geminiApiKey ||
  // Hard-coded fallback (better to use EAS secrets in production)
  'REDACTED_API_KEY';

// Lazy initialization - only create when API key is available
let genAI: GoogleGenerativeAI | null = null;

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
    const model = getModel();
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("Gemini Error:", error);
    if (error.message?.includes('GEMINI_API_KEY is not configured')) {
      return "⚠️ AI chatbot is not configured yet. Please contact the developer to set up the API key.";
    }
    return "I'm having trouble connecting to my fitness brain right now. Try again in a second!";
  }
}
