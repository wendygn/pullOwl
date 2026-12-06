import type { Message, ToolCallPart, Usage } from "@anvia/core";
import type { EvalTarget } from "@anvia/core/evals";
import type { SkippedFile } from "@pull-owl/db";
import { reviewPullRequest } from "../review/index.js";
import { selectReviewedDiff } from "../review/diff.js";
import type { SubmittedReview } from "../types.js";
import type { FixtureSpec, ReviewCaseInput, ReviewExpectation } from "./cases.js";
import {
  addFilesPatch,
  buildFixtureRepo,
  fixtureBaseDirectory,
  listRepositoryFiles,
  readFixturePatch,
  type FixturePatch,
} from "./fixture.js";

export type ReviewOutput = {
  review: SubmittedReview;
  includedFiles: string[];
  /** Files the review budget dropped before the reviewer ever saw them. */
  budgetSkippedFiles: SkippedFile[];
  /** Budget skips plus the files the reviewer said it did not read. */
  skippedFiles: SkippedFile[];
  /** Every path in the checked-out pull request, changed or not. */
  repositoryFiles: string[];
  messages: Message[];
  toolCalls: ToolCallPart[];
  usage: Usage;
  durationMs: number;
};

/**
 * Runs the reviewer exactly the way the worker runs it: same diff budget, same prompt, same
 * tools, same entry point. Only fetching and cloning are replaced by a fixture.
 */
export function createReviewTarget(): EvalTarget<ReviewCaseInput, ReviewOutput, ReviewExpectation> {
  return async (input) => {
    const patches = await resolvePatches(input.fixture);
    const fixture = await buildFixtureRepo({ base: fixtureBaseDirectory(), patches });

    try {
      const startedAt = Date.now();
      const run = await reviewPullRequest({
        ref: { owner: "example", repo: "review-service", pullNumber: 1 },
        prUrl: "https://github.com/example/review-service/pull/1",
        headSha: fixture.headSha,
        diff: fixture.diff,
        repoDirectory: fixture.directory,
      });

      return {
        review: run.review,
        includedFiles: run.includedFiles,
        budgetSkippedFiles: selectReviewedDiff(fixture.diff).skippedFiles,
        skippedFiles: run.skippedFiles,
        repositoryFiles: await listRepositoryFiles(fixture.directory),
        messages: run.outcome.messages,
        toolCalls: toolCallsOf(run.outcome.messages),
        usage: run.outcome.usage,
        durationMs: Date.now() - startedAt,
      };
    } finally {
      await fixture.cleanup();
    }
  };
}

function toolCallsOf(messages: readonly Message[]) {
  return messages.flatMap((message) => {
    if (message.role !== "assistant") return [];

    if (typeof message.content === "string") return [];

    return message.content.filter((part): part is ToolCallPart => part.type === "tool-call");
  });
}

async function resolvePatches(fixture: FixtureSpec): Promise<FixturePatch[]> {
  const generated: FixturePatch[] = [];

  if (fixture.kind === "oversized") {
    generated.push({ name: "oversized.patch", content: addFilesPatch(fixture.files) });
  } else {
    for (const name of fixture.patches) {
      generated.push({ name, content: await readFixturePatch(name) });
    }
  }

  return generated;
}
