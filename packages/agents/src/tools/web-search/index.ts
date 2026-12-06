import { createTool } from "@anvia/core";
import { z } from "zod";
import { searchWeb } from "./service.js";

export const webSearchTool = createTool({
  name: "web_search",
  description: "Search the web for current information.",
  inputSchema: z.object({
    query: z.string().min(1),
    maxResults: z.number().int().min(1).max(20).optional(),
  }),
  handler: ({ query, maxResults }) => searchWeb(query, maxResults),
});
