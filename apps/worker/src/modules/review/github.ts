import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { PullRequestRef } from "@pull-owl/agents";

const run = promisify(execFile);

const maxBuffer = 16 * 1024 * 1024;
const gitTimeoutMs = 10 * 60 * 1000;
const httpTimeoutMs = 2 * 60 * 1000;

/**
 * GitHub serves roughly 30 KB/s per connection, and repositories commit large assets the
 * reviewer never reads: one real repository carries a 17 MB engine binary that turned a
 * shallow clone into a seven minute wait. Checking out only what the reviewer can read
 * brings that back to seconds.
 */
const checkoutBlobLimitBytes = 1024 * 1024;

type TreeEntry = { path: string; type: string; size?: number };

type TreeResponse = { tree?: TreeEntry[]; truncated?: boolean };

export async function fetchPullRequestDiff(ref: PullRequestRef) {
  const { owner, repo, pullNumber } = ref;
  const response = await requestGitHub(
    `https://github.com/${owner}/${repo}/pull/${pullNumber}.diff`,
    `reading the diff of ${owner}/${repo}#${pullNumber}`,
  );

  if (response.status === 404) {
    throw new Error(
      `GitHub could not find ${owner}/${repo}#${pullNumber}. Private repositories are not supported yet.`,
    );
  }

  if (!response.ok) {
    throw new Error(`GitHub returned ${response.status} while reading the pull request diff.`);
  }

  const diff = await response.text();

  if (!diff.startsWith("diff --git")) {
    throw new Error(
      `GitHub did not return a diff for ${owner}/${repo}#${pullNumber}. The pull request may not exist, or the repository may be private.`,
    );
  }

  return diff;
}

export async function checkoutPullRequest(
  ref: PullRequestRef,
  directory: string,
  diff: string,
) {
  const { owner, repo, pullNumber } = ref;

  // One fetch of the pull request head replaces a full clone plus a second fetch, which used
  // to download the default branch that the review never reads.
  await git(["init", "--quiet", directory]);
  await git(["remote", "add", "origin", `https://github.com/${owner}/${repo}.git`], {
    cwd: directory,
  });
  await git(
    [
      "fetch",
      "--depth",
      "1",
      "--no-tags",
      "--quiet",
      "--filter=blob:none",
      "origin",
      `pull/${pullNumber}/head`,
    ],
    { cwd: directory },
  );

  const { stdout } = await git(["rev-parse", "FETCH_HEAD"], { cwd: directory });
  const headSha = stdout.trim();
  const skipped = await largeBlobsToSkip(ref, headSha, changedPaths(diff));

  if (skipped.length > 0) {
    await git(
      ["sparse-checkout", "set", "--no-cone", "*", ...skipped.map((path) => `!/${path}`)],
      { cwd: directory },
    );
  }

  await git(["checkout", "--detach", "--quiet", "FETCH_HEAD"], { cwd: directory });

  return headSha;
}

/**
 * Blobs above the limit are not materialised. The sizes come from the GitHub tree API because
 * a partial clone only carries trees until a file is actually checked out. A failed or
 * truncated lookup returns no exclusions, which costs time but never breaks the review.
 */
async function largeBlobsToSkip(ref: PullRequestRef, headSha: string, changed: string[]) {
  const url = `https://api.github.com/repos/${ref.owner}/${ref.repo}/git/trees/${headSha}?recursive=1`;
  const response = await requestGitHub(url, "listing the files of the pull request", {
    accept: "application/vnd.github+json",
  }).catch(() => null);

  if (!response?.ok) return [];

  const tree = (await response.json()) as TreeResponse;

  if (!tree.tree || tree.truncated) return [];

  const changedPaths = new Set(changed);

  return tree.tree
    .filter((entry) => entry.type === "blob")
    .filter((entry) => (entry.size ?? 0) > checkoutBlobLimitBytes)
    .map((entry) => entry.path)
    .filter((path) => !changedPaths.has(path))
    // The pattern would match other files, so a path with glob characters stays checked out.
    .filter((path) => !/[*?[\]\\]/.test(path));
}

/** Files the pull request changes stay checked out even when they exceed the size limit. */
function changedPaths(diff: string) {
  const paths: string[] = [];

  for (const match of diff.matchAll(/^\+\+\+ b\/(.+)$/gm)) {
    if (match[1]) paths.push(match[1]);
  }

  return paths;
}

/** A stalled answer from GitHub must end the review, not leave it running forever. */
async function requestGitHub(url: string, action: string, headers: Record<string, string> = {}) {
  try {
    return await fetch(url, {
      headers: { "user-agent": "pull-owl", ...headers },
      signal: AbortSignal.timeout(httpTimeoutMs),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error(
        `GitHub did not answer within ${httpTimeoutMs / 60_000} minutes while ${action}.`,
      );
    }

    throw new Error(`GitHub could not be reached while ${action}.`);
  }
}

async function git(args: string[], options: { cwd?: string } = {}) {
  try {
    return await run("git", args, { ...options, maxBuffer, timeout: gitTimeoutMs });
  } catch (error) {
    throw new Error(gitFailure(args[0] ?? "git", error));
  }
}

function gitFailure(command: string, error: unknown) {
  const { killed, stderr } = error as { killed?: boolean; stderr?: unknown };

  if (killed) {
    return `git ${command} was stopped after ${gitTimeoutMs / 60_000} minutes. Check the connection to GitHub.`;
  }

  const detail = typeof stderr === "string" ? stderr.trim() : "";

  if (detail.length > 0) return `git ${command} failed: ${detail}`;

  return `git ${command} failed.`;
}
