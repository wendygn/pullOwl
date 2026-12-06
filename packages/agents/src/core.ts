import { AnthropicClient } from "@anvia/anthropic";
import { Agent, type CompletionModel } from "@anvia/core";
import { OPENAI_REASONING_EFFORTS, OpenAIClient, type OpenAIReasoningControls } from "@anvia/openai";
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
  const agentTools = [...tools];

  if (options.tools) {
    agentTools.push(...options.tools);
  }

  const agent = new Agent({
    id: "pullowl",
    model,
    instructions: options.instructions ?? instructions,
    tools: agentTools,
    controls: modelConfig.reasoningEffort
      ? { reasoningEffort: modelConfig.reasoningEffort }
      : undefined,
    memory: options.memory ?? { store: memory },
    observability: {
      observers: { lens: lensObserver },
      primaryTrace: "lens",
    },
    maxTurns: options.maxTurns ?? 16,
  });

  return agent.stream({ prompt: options.prompt, session: options.session });
}

/** Gateway models are not in the vendor's model table, so their reasoning control must be declared. */
const gatewayReasoningControls: OpenAIReasoningControls = {
  reasoningEffort: {
    type: "select",
    label: "Reasoning effort",
    options: OPENAI_REASONING_EFFORTS,
  },
};

function createModel(
  modelId: string,
  config: HarnessModel,
  apiKey?: string,
): CompletionModel {
  if (config.client === "openai") {
    return new OpenAIClient({
      apiKey: getApiKey(config.apiKeyEnv ?? "OPENAI_API_KEY", apiKey),
      baseUrl: config.baseUrl,
    }).completionModel<string, OpenAIReasoningControls>({
      modelId,
      api: config.api ?? "responses",
      contextLimits: config.context,
      controls: config.reasoningEffort ? gatewayReasoningControls : undefined,
    });
  }

  return new AnthropicClient({
    apiKey: getApiKey(config.apiKeyEnv ?? "ANTHROPIC_API_KEY", apiKey),
    baseUrl: config.baseUrl,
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
