import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { PullRequestRef } from "@pull-owl/agents";

const run = promisify(execFile);

const maxBuffer = 16 * 1024 * 1024;

export async function fetchPullRequestDiff(ref: PullRequestRef) {
  const { owner, repo, pullNumber } = ref;
  const response = await fetch(`https://github.com/${owner}/${repo}/pull/${pullNumber}.diff`, {
    headers: { "user-agent": "pull-owl" },
  });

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

export async function checkoutPullRequest(ref: PullRequestRef, directory: string) {
  const { owner, repo, pullNumber } = ref;

  await run(
    "git",
    ["clone", "--depth", "1", "--quiet", `https://github.com/${owner}/${repo}.git`, directory],
    {
      maxBuffer,
    },
  );
  await run("git", ["fetch", "--depth", "1", "--quiet", "origin", `pull/${pullNumber}/head`], {
    cwd: directory,
    maxBuffer,
  });
  await run("git", ["checkout", "--detach", "--quiet", "FETCH_HEAD"], {
    cwd: directory,
    maxBuffer,
  });

  const { stdout } = await run("git", ["rev-parse", "HEAD"], { cwd: directory });

  return stdout.trim();
}
