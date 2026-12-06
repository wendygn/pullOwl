import { z } from "zod";

const pullRequestUrlPattern =
  /^https:\/\/github\.com\/(?<owner>[\w.-]+)\/(?<repo>[\w.-]+)\/pull\/(?<pullNumber>\d+)\/?$/;

export function parsePullRequestUrl(prUrl: string) {
  const match = pullRequestUrlPattern.exec(prUrl);

  if (!match?.groups) return null;

  return {
    owner: match.groups.owner!,
    repo: match.groups.repo!,
    pullNumber: Number(match.groups.pullNumber),
  };
}

export const createReviewSchema = z.object({
  prUrl: z.string().trim().refine((value) => parsePullRequestUrl(value) !== null, {
    message: "Use a GitHub pull request URL such as https://github.com/owner/repo/pull/123.",
  }),
});

export const reviewIdSchema = z.object({ id: z.uuid() });
