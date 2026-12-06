import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, extname, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadPlugins } from "./plugins.js";
import type { HarnessConfig, LoadedHarnessConfig } from "./types.js";

export function defineHarnessConfig(config: HarnessConfig): HarnessConfig {
  return config;
}

export async function loadHarnessConfig(
  configPath = process.env.HARNESS_CONFIG_PATH ?? "harness.config.ts",
): Promise<LoadedHarnessConfig> {
  const absoluteConfigPath = findConfigPath(configPath);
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

/**
 * Workers run from their own package directory, so the harness config is searched upwards
 * instead of being resolved against the current working directory only.
 */
function findConfigPath(configPath: string) {
  const direct = resolve(configPath);

  if (existsSync(direct)) return direct;

  if (isAbsolute(configPath) || configPath.includes("/")) {
    throw new Error(`Cannot find the harness config at ${direct}.`);
  }

  let directory = process.cwd();

  while (true) {
    const candidate = join(directory, configPath);

    if (existsSync(candidate)) return candidate;

    const parent = dirname(directory);

    if (parent === directory) {
      throw new Error(
        `Cannot find ${configPath} from ${process.cwd()}. Run from the repository or set HARNESS_CONFIG_PATH.`,
      );
    }

    directory = parent;
  }
}
