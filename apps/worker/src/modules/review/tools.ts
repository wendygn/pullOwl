import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { promisify } from "node:util";
import { createTool } from "@anvia/core";
import type { ReviewFinding, SkippedFile } from "@pull-owl/db";
import { z } from "zod";

const run = promisify(execFile);

const maxBuffer = 8 * 1024 * 1024;
const grepOutputLines = 80;
const gitLsFilesLimit = 300;

export type SubmittedReview = {
  summary: string;
  verdict: "approve" | "needs_changes";
  findings: ReviewFinding[];
  skippedFiles: SkippedFile[];
};

const severitySchema = z.enum(["blocker", "fix", "nit"]);
const categorySchema = z.enum([
  "correctness",
  "security",
  "performance",
  "maintainability",
  "rules",
]);

/**
 * Tools are built per review because every file tool reads from this review's checkout.
 * A shared plugin cannot know which checkout the current job owns.
 */
export function createReviewTools(input: {
  repoDirectory: string;
  capture: (review: SubmittedReview) => void;
}) {
  const { repoDirectory, capture } = input;

  const readFileTool = createTool({
    name: "read_file",
    description:
      "Read a file from the pull request checkout. Paths are relative to the repository root.",
    inputSchema: z.object({
      path: z.string().min(1),
      startLine: z.number().int().min(1).optional(),
      maxLines: z.number().int().min(1).max(400).optional(),
    }),
    handler: async ({ path, startLine, maxLines }) => {
      const absolutePath = resolveInsideRepository(repoDirectory, path);
      const content = await readFile(absolutePath, "utf8").catch(() => {
        throw new Error(`Cannot read "${path}" from the checkout.`);
      });
      const lines = content.split("\n");
      const firstLine = startLine ?? 1;
      const limit = maxLines ?? 200;
      const selected = lines.slice(firstLine - 1, firstLine - 1 + limit);

      return {
        path,
        startLine: firstLine,
        content: selected.map((line, index) => `${firstLine + index}: ${line}`).join("\n"),
        truncated: firstLine - 1 + limit < lines.length,
      };
    },
  });

  const grepTool = createTool({
    name: "grep",
    description:
      "Search the checkout with grep and return matching lines as path:line:text. Use it to find definitions and callers.",
    inputSchema: z.object({
      pattern: z.string().min(1),
      pathPrefix: z.string().optional(),
    }),
    handler: async ({ pattern, pathPrefix }) => {
      const searchPath = pathPrefix ? resolveInsideRepository(repoDirectory, pathPrefix) : ".";
      const args = [
        "-rIn",
        "--exclude-dir=.git",
        "--exclude-dir=node_modules",
        "--max-count=5",
        "--",
        pattern,
        searchPath,
      ];

      try {
        const { stdout } = await run("grep", args, { cwd: repoDirectory, maxBuffer });

        return { matches: stdout.trim().split("\n").slice(0, grepOutputLines) };
      } catch (error) {
        if ((error as { code?: number }).code === 1) {
          return { matches: [] };
        }

        throw error;
      }
    },
  });

  const listFilesTool = createTool({
    name: "list_files",
    description: "List tracked files in the checkout, optionally filtered by path prefix.",
    inputSchema: z.object({
      pathPrefix: z.string().optional(),
    }),
    handler: async ({ pathPrefix }) => {
      const { stdout } = await run("git", ["ls-files"], { cwd: repoDirectory, maxBuffer });
      const files = stdout
        .split("\n")
        .filter((file) => file.length > 0)
        .filter((file) => (pathPrefix ? file.startsWith(pathPrefix) : true));

      return { files: files.slice(0, gitLsFilesLimit), total: files.length };
    },
  });

  const submitReviewTool = createTool({
    name: "submit_review",
    description:
      "Submit the finished review. Call this exactly once, after you have inspected every changed file you were given.",
    inputSchema: z.object({
      summary: z.string().min(1),
      verdict: z.enum(["approve", "needs_changes"]),
      findings: z
        .array(
          z.object({
            file: z.string().min(1),
            line: z.number().int().min(1).nullable(),
            severity: severitySchema,
            category: categorySchema,
            title: z.string().min(1),
            body: z.string().min(1),
            suggestion: z.string().optional(),
          }),
        )
        .default([]),
      skippedFiles: z
        .array(z.object({ path: z.string().min(1), reason: z.string().min(1) }))
        .default([]),
    }),
    handler: (review) => {
      capture(review);

      return { accepted: true, findings: review.findings.length };
    },
  });

  return [readFileTool, grepTool, listFilesTool, submitReviewTool];
}

function resolveInsideRepository(repoDirectory: string, path: string) {
  const segments = path.split(/[\\/]/);

  if (segments.includes("..") || segments.includes(".git")) {
    throw new Error(`Path "${path}" must stay inside the repository.`);
  }

  const absolutePath = resolve(repoDirectory, path);

  if (absolutePath !== repoDirectory && !absolutePath.startsWith(`${repoDirectory}${sep}`)) {
    throw new Error(`Path "${path}" must stay inside the repository.`);
  }

  return absolutePath;
}
