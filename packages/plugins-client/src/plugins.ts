import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { PluginTool } from "./types.js";

type PluginManifest = {
  name: string;
  entry: string;
};

export async function loadPlugins(pluginsPath: string): Promise<PluginTool[]> {
  let entries;

  try {
    entries = await readdir(pluginsPath, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];

    throw error;
  }

  const tools = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => loadPlugin(join(pluginsPath, entry.name))),
  );

  return tools.flat();
}

async function loadPlugin(pluginPath: string): Promise<PluginTool[]> {
  const manifestPath = join(pluginPath, "plugin.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as Partial<PluginManifest>;

  if (!manifest.name || !manifest.entry) {
    throw new Error(`${manifestPath} requires "name" and "entry".`);
  }

  const pluginModule = (await import(pathToFileURL(resolve(pluginPath, manifest.entry)).href)) as {
    default?: PluginTool | PluginTool[];
  };
  const exportedTools = pluginModule.default;

  if (!exportedTools) {
    throw new Error(`${manifest.name} must default-export a tool or tool array.`);
  }

  return Array.isArray(exportedTools) ? exportedTools : [exportedTools];
}
