import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

export type ReviewStatus = "queued" | "running" | "succeeded" | "failed" | "canceled";

export type ReviewVerdict = "approve" | "needs_changes";

export type ReviewSeverity = "blocker" | "fix" | "nit";

export type ReviewCategory =
  | "correctness"
  | "security"
  | "performance"
  | "maintainability"
  | "rules";

export type ReviewFinding = {
  file: string;
  /** Null when the finding is about the change as a whole, not a single line. */
  line: number | null;
  severity: ReviewSeverity;
  category: ReviewCategory;
  title: string;
  body: string;
  suggestion?: string | undefined;
};

export type SkippedFile = {
  path: string;
  reason: string;
};

export type FindingVerificationStatus = "fixed" | "still_present" | "uncertain";

export type FindingVerification = {
  /** A snapshot keeps the verification readable if the earlier review is later unlinked. */
  finding: ReviewFinding;
  status: FindingVerificationStatus;
  explanation: string;
};

export const reviews = pgTable("reviews", {
  id: uuid().primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  prUrl: text("pr_url").notNull(),
  owner: text().notNull(),
  repo: text().notNull(),
  pullNumber: integer("pull_number").notNull(),
  previousReviewId: uuid("previous_review_id").references((): AnyPgColumn => reviews.id, {
    onDelete: "set null",
  }),
  /** The user can move a queued or running review to "canceled"; the worker reads this column to stop. */
  status: text().$type<ReviewStatus>().notNull().default("queued"),
  headSha: text("head_sha"),
  verdict: text().$type<ReviewVerdict>(),
  summary: text(),
  findings: jsonb().$type<ReviewFinding[]>().notNull().default([]),
  findingVerifications: jsonb("finding_verifications")
    .$type<FindingVerification[]>()
    .notNull()
    .default([]),
  skippedFiles: jsonb("skipped_files").$type<SkippedFile[]>().notNull().default([]),
  error: text(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export type Review = typeof reviews.$inferSelect;
