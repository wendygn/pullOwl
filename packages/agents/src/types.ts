import type { AgentOptions, AgentOutcome, AgentPrompt, MemoryScope } from "@anvia/core";
import type {
  FindingVerification,
  FindingVerificationStatus,
  ReviewFinding,
  SkippedFile,
} from "@pull-owl/db";

export type RunAgentOptions = {
  prompt: AgentPrompt;
  model?: string;
  apiKey?: string;
  instructions?: string;
  tools?: AgentOptions["tools"];
  memory?: AgentOptions["memory"];
  session?: MemoryScope;
  maxTurns?: number;
};

export type PullRequestRef = {
  owner: string;
  repo: string;
  pullNumber: number;
};

export type SubmittedFindingVerification = {
  /** Zero-based position in the previous review's findings, which keeps the submission compact. */
  findingIndex: number;
  status: FindingVerificationStatus;
  explanation: string;
};

export type SubmittedReview = {
  summary: string;
  verdict: "approve" | "needs_changes";
  findings: ReviewFinding[];
  findingVerifications: SubmittedFindingVerification[];
  skippedFiles: SkippedFile[];
};

export type ReviewedDiff = {
  diff: string;
  includedFiles: string[];
  skippedFiles: SkippedFile[];
};

export type ReviewPullRequestInput = {
  ref: PullRequestRef;
  prUrl: string;
  headSha: string;
  diff: string;
  repoDirectory: string;
  previousReview?:
    | {
        headSha: string | null;
        findings: ReviewFinding[];
      }
    | undefined;
  /** Aborting stops the reviewer at its next step, for a review the user cancelled. */
  signal?: AbortSignal | undefined;
};

export type ReviewRun = {
  review: SubmittedReview;
  findingVerifications: FindingVerification[];
  includedFiles: string[];
  /** Files the diff budget dropped, plus the ones the reviewer said it did not read. */
  skippedFiles: SkippedFile[];
  /** The finished agent run, kept so a caller can inspect turns, messages, and usage. */
  outcome: AgentOutcome;
};
