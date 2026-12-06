import type { AgentOptions, ModelContextLimits } from "@anvia/core";

export type PluginTool = NonNullable<AgentOptions["tools"]>[number];

export type ReasoningEffort = "none" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max";

export type HarnessModel = {
  client: "openai" | "anthropic";
  context: ModelContextLimits;
  reasoningEffort?: ReasoningEffort;
  /** Points the client at an OpenAI- or Anthropic-compatible gateway instead of the vendor API. */
  baseUrl?: string;
  /** OpenAI only. "responses" uses the Responses API, "chat" uses chat completions. */
  api?: "responses" | "chat";
  /** Environment variable holding this model's API key. */
  apiKeyEnv?: string;
};

export type HarnessConfig = {
  promptPath: string;
  defaultModel: string;
  models: Record<string, HarnessModel>;
  pluginsPath: string;
};

export type LoadedHarnessConfig = {
  config: HarnessConfig;
  instructions: string;
  tools: PluginTool[];
};
