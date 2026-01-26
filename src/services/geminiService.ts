import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from '@google/generative-ai';
import { GoogleGenAI } from '@google/genai';
import Constants from 'expo-constants';

// Get API key from app config (set via EAS Build secrets)
const API_KEY = Constants.expoConfig?.extra?.geminiApiKey;

if (!API_KEY) {
  throw new Error(
    'GEMINI_API_KEY is not configured. ' +
    'Please set it in EAS Build via secrets or in app.config.ts under extra.geminiApiKey. ' +
    'Do not use .env for sensitive API keys as they will be embedded in the APK.'
  );
}

const genAI = new GoogleGenerativeAI(API_KEY);

// Use gemini-2.5-flash for faster, cheaper, and more reliable workout tips
const model = genAI.getGenerativeModel({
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

export async function generateWorkoutSuggestion(prompt: string): Promise<string> {
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to my fitness brain right now. Try again in a second!";
  }
}
