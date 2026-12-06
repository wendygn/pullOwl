import { defineHarnessConfig } from "@pull-owl/plugins-client";

export default defineHarnessConfig({
  promptPath: "./prompt.md",
  defaultModel: "deepseek/deepseek-v4.1-flash-1017",
  models: {
    "deepseek/deepseek-v4.1-flash-1017": {
      client: "openai",
      api: "chat",
      baseUrl: "https://openrouter.ai/api/v1",
      apiKeyEnv: "OPENROUTER_API_KEY",
      context: {
        contextWindow: 1_048_576,
        maxOutputTokens: 32_000,
      },
      reasoningEffort: "medium",
    },
  },
  pluginsPath: "./plugins",
});
