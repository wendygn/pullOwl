import { z } from "zod";

const requestTimeoutMs = 30_000;
const pullRequestSchema = z.object({ head: z.object({ sha: z.string().min(1) }) });

export async function fetchLatestPullRequestHead(ref: {
  owner: string;
  repo: string;
  pullNumber: number;
}) {
  const { owner, repo, pullNumber } = ref;
  let response: Response;

  try {
    response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`, {
      headers: { accept: "application/vnd.github+json", "user-agent": "pull-owl" },
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("GitHub did not answer while checking the pull request's latest commit.");
    }

    throw new Error("GitHub could not be reached while checking the pull request's latest commit.");
  }

  if (response.status === 404) {
    throw new Error(
      `GitHub could not find ${owner}/${repo}#${pullNumber}. Private repositories are not supported yet.`,
    );
  }

  if (!response.ok) {
    throw new Error(
      `GitHub returned ${response.status} while checking the pull request's latest commit.`,
    );
  }

  return pullRequestSchema.parse(await response.json()).head.sha;
}
