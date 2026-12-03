import "dotenv/config";

export const config = {
  port: Number(process.env.PORT || 3000),
  lmStudioBaseUrl: (process.env.LM_STUDIO_BASE_URL || "http://localhost:1234/v1").replace(/\/$/, ""),
  lmStudioModel: process.env.LM_STUDIO_MODEL || "gemma-3n-e4b-it",
  lmStudioApiKey: process.env.LM_STUDIO_API_KEY || "lm-studio",
  temperature: Number(process.env.LM_STUDIO_TEMPERATURE || 0.2),
  maxTokens: Number(process.env.LM_STUDIO_MAX_TOKENS || 1800)
};
