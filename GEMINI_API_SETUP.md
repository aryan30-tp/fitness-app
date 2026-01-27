# Gemini API Setup

The app uses Google's Gemini API for the AI chatbot feature.

## For Production Builds (EAS Build)

Set the API key as an environment secret:

```bash
npx eas secret:create --scope project --name CI_GEMINI_API_KEY --value "your-api-key-here"
```

The key will be automatically injected during builds via `app.config.ts`.

## For Local Development/Testing

If you want to test the chatbot locally without building, temporarily add your key to `app.config.ts`:

```typescript
extra: {
  // ...other config
  geminiApiKey: process.env.CI_GEMINI_API_KEY || 'YOUR_DEV_KEY_HERE', // Only for local testing
}
```

**⚠️ IMPORTANT**: Never commit your actual API key to git! The line above is just for local testing.

## Getting an API Key

1. Go to https://aistudio.google.com/apikey
2. Create a new API key
3. Use it with one of the methods above

## Current Behavior

Without an API key configured, the chatbot will show:
> "⚠️ AI chatbot is not configured yet. Please contact the developer to set up the API key."

This prevents the app from crashing but lets users know the feature needs setup.
