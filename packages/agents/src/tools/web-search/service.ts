import { tavily } from "@tavily/core";

export async function searchWeb(query: string, maxResults = 5) {
  const apiKey = process.env.TAVILY_API_KEY;

  if (!apiKey) {
    throw new Error("Set TAVILY_API_KEY to use web search.");
  }

  return tavily({ apiKey }).search(query, { maxResults });
}
