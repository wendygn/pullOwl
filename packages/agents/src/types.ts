import type { AgentOptions, AgentPrompt, MemoryScope } from "@anvia/core";

export type RunAgentOptions = {
  prompt: AgentPrompt;
  model?: string;
  apiKey?: string;
  instructions?: string;
  tools?: AgentOptions["tools"];
  memory?: AgentOptions["memory"];
  session?: MemoryScope;
  maxTurns?: number;
};
