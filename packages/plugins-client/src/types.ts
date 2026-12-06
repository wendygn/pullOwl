import type { AgentOptions, ModelContextLimits } from "@anvia/core";

export type PluginTool = NonNullable<AgentOptions["tools"]>[number];

export type ReasoningEffort = "none" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max";

export type HarnessModel = {
  client: "openai" | "anthropic";
  context: ModelContextLimits;
  reasoningEffort?: ReasoningEffort;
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
