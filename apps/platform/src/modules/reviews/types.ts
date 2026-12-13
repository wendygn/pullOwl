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
  finding: ReviewFinding;
  status: FindingVerificationStatus;
  explanation: string;
};

export type Review = {
  id: string;
  prUrl: string;
  owner: string;
  repo: string;
  pullNumber: number;
  previousReviewId: string | null;
  nextReviewId?: string | null;
  status: ReviewStatus;
  headSha: string | null;
  verdict: ReviewVerdict | null;
  summary: string | null;
  findings: ReviewFinding[];
  findingVerifications: FindingVerification[];
  skippedFiles: SkippedFile[];
  error: string | null;
  createdAt: string;
  completedAt: string | null;
};
