import { readFile } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadPlugins } from "./plugins.js";
import type { HarnessConfig, LoadedHarnessConfig } from "./types.js";

export function defineHarnessConfig(config: HarnessConfig): HarnessConfig {
  return config;
}

export async function loadHarnessConfig(
  configPath = "harness.config.ts",
): Promise<LoadedHarnessConfig> {
  const absoluteConfigPath = resolve(configPath);
  const configModule = (await import(pathToFileURL(absoluteConfigPath).href)) as {
    default?: HarnessConfig;
  };
  const config = configModule.default;

  if (!config) {
    throw new Error(`${absoluteConfigPath} must have a default export.`);
  }

  if (extname(config.promptPath) !== ".md") {
    throw new Error("promptPath must point to a Markdown (.md) file.");
  }

  if (!(config.defaultModel in config.models)) {
    throw new Error(`defaultModel "${config.defaultModel}" is not present in models.`);
  }

  const root = dirname(absoluteConfigPath);
  const [instructions, tools] = await Promise.all([
    readFile(resolve(root, config.promptPath), "utf8"),
    loadPlugins(resolve(root, config.pluginsPath)),
  ]);

  return { config, instructions, tools };
}
