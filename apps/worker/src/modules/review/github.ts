import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { SkippedFile } from "@pull-owl/db";

const run = promisify(execFile);

const maxBuffer = 16 * 1024 * 1024;

/** Pull requests with more changes than this are reviewed partially, never silently. */
const reviewFileLimit = 40;
const reviewDiffLineLimit = 1500;

export type PullRequestRef = {
  owner: string;
  repo: string;
  pullNumber: number;
};

export type ReviewedDiff = {
  diff: string;
  includedFiles: string[];
  skippedFiles: SkippedFile[];
};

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

  await run("git", ["clone", "--depth", "1", "--quiet", `https://github.com/${owner}/${repo}.git`, directory], {
    maxBuffer,
  });
  await run("git", ["fetch", "--depth", "1", "--quiet", "origin", `pull/${pullNumber}/head`], {
    cwd: directory,
    maxBuffer,
  });
  await run("git", ["checkout", "--detach", "--quiet", "FETCH_HEAD"], { cwd: directory, maxBuffer });

  const { stdout } = await run("git", ["rev-parse", "HEAD"], { cwd: directory });

  return stdout.trim();
}

/** Keeps the diff that fits the review budget and reports the rest as skipped. */
export function selectReviewedDiff(diff: string): ReviewedDiff {
  const blocks = diff.split(/^(?=diff --git )/m).filter((block) => block.trim().length > 0);
  const included: string[] = [];
  const includedFiles: string[] = [];
  const skippedFiles: SkippedFile[] = [];
  let diffLines = 0;

  for (const block of blocks) {
    const path = changedPath(block);

    if (!path) {
      skippedFiles.push({ path: "unknown", reason: "Not included: the diff block has no file name." });
      continue;
    }

    const blockLines = block.split("\n").length;
    const overFileLimit = includedFiles.length >= reviewFileLimit;
    const overLineLimit = diffLines + blockLines > reviewDiffLineLimit;

    if (overFileLimit || overLineLimit) {
      skippedFiles.push({
        path,
        reason: "Not included: the pull request is larger than the review budget for one review.",
      });
      continue;
    }

    included.push(block);
    includedFiles.push(path);
    diffLines += blockLines;
  }

  return { diff: included.join(""), includedFiles, skippedFiles };
}

function changedPath(block: string) {
  return /^\+\+\+ b\/(.+)$/m.exec(block)?.[1];
}
