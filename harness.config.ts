import { defineHarnessConfig } from "@pull-owl/plugins-client";

export default defineHarnessConfig({
  promptPath: "./prompt.md",
  defaultModel: "gpt-5.6",
  models: {
    "gpt-5.6": {
      client: "openai",
      context: {
        contextWindow: 1_000_000,
        maxOutputTokens: 128_000,
      },
      reasoningEffort: "medium",
    },
    "claude-opus-5": {
      client: "anthropic",
      context: {
        contextWindow: 1_000_000,
        maxOutputTokens: 128_000,
      },
      reasoningEffort: "medium",
    },
  },
  pluginsPath: "./plugins",
});
