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
  prUrl: z
    .string()
    .trim()
    .refine((value) => parsePullRequestUrl(value) !== null, {
      message: "Use a GitHub pull request URL such as https://github.com/owner/repo/pull/123.",
    }),
});

export const reviewIdSchema = z.object({ id: z.uuid() });

/** One review and a batch take the same route, so the ids are always a list. */
export const deleteReviewsSchema = z.object({ ids: z.array(z.uuid()).min(1).max(50) });

/**
 * `before` and `beforeId` are the keyset of the last review on the previous page, so a review
 * created between two requests can neither duplicate nor skip one at the page boundary.
 */
export const listReviewsSchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(50).default(10),
    before: z.coerce.date().optional(),
    beforeId: z.uuid().optional(),
  })
  .refine((value) => (value.before === undefined) === (value.beforeId === undefined), {
    message: "Send before and beforeId together, or neither.",
  });
