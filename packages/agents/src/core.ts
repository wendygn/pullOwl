import { AnthropicClient } from "@anvia/anthropic";
import { Agent } from "@anvia/core";
import { OpenAIClient } from "@anvia/openai";
import { lensObserver } from "@pull-owl/observability";
import { loadHarnessConfig, type HarnessModel } from "@pull-owl/plugins-client";
import { memory } from "./memory.js";
import type { RunAgentOptions } from "./types.js";

export async function runAgent(options: RunAgentOptions) {
  const { config, instructions, tools } = await loadHarnessConfig();
  const modelId = options.model ?? config.defaultModel;
  const modelConfig = config.models[modelId];

  if (!modelConfig) {
    throw new Error(
      `Unknown model "${modelId}". Available models: ${Object.keys(config.models).join(", ")}.`,
    );
  }

  const model = createModel(modelId, modelConfig, options.apiKey);

  const agent = new Agent({
    id: "pullowl",
    model,
    instructions: options.instructions ?? instructions,
    tools: [...tools, ...(options.tools ?? [])],
    controls: modelConfig.reasoningEffort
      ? { reasoningEffort: modelConfig.reasoningEffort }
      : undefined,
    memory: options.memory ?? { store: memory },
    observability: {
      observers: { lens: lensObserver },
      primaryTrace: "lens",
    },
    maxTurns: 75,
  });

  return agent.stream({ prompt: options.prompt, session: options.session });
}

function createModel(modelId: string, config: HarnessModel, apiKey?: string) {
  if (config.client === "openai") {
    return new OpenAIClient({
      apiKey: getApiKey("OPENAI_API_KEY", apiKey),
    }).completionModel({
      modelId,
      api: "responses",
      contextLimits: config.context,
    });
  }

  return new AnthropicClient({
    apiKey: getApiKey("ANTHROPIC_API_KEY", apiKey),
  }).completionModel({
    modelId,
    contextLimits: config.context,
  });
}

function getApiKey(environmentVariable: string, value?: string) {
  const apiKey = value ?? process.env[environmentVariable];

  if (!apiKey) {
    throw new Error(`Set ${environmentVariable} or pass an API key.`);
  }

  return apiKey;
}
