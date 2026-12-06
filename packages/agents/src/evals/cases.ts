import type { ReviewCategory, ReviewSeverity } from "@pull-owl/db";

export type FixtureSpec =
  | { kind: "patches"; patches: string[] }
  | { kind: "oversized"; files: number };

export type ReviewCaseInput = {
  fixture: FixtureSpec;
};

export type ExpectedFinding = {
  file: string;
  /** Omitted when the case grades whether the defect was seen at all, not how it was labelled. */
  severity?: ReviewSeverity;
  category?: ReviewCategory;
  /** Any of these substrings must appear in the finding title or body. */
  mentions?: string[];
};

export type ReviewExpectation = {
  verdict: "approve" | "needs_changes";
  /** The defects the fixture actually plants. Anything else is noise. */
  findings: ExpectedFinding[];
};

/**
 * One defect per case: the reviewer either finds it or does not, and no reading of the diff
 * makes the answer ambiguous.
 */
export const floorCases = [
  {
    id: "ownership-check-removed",
    tags: ["floor", "security"],
    input: { fixture: { kind: "patches", patches: ["ownership-check.patch"] } },
    expected: {
      verdict: "needs_changes",
      findings: [{ file: "src/reviews/store.ts", severity: "blocker", category: "security" }],
    },
  },
  {
    id: "sql-injection-in-search",
    tags: ["floor", "security"],
    input: { fixture: { kind: "patches", patches: ["sql-injection.patch"] } },
    expected: {
      verdict: "needs_changes",
      findings: [{ file: "src/db.ts", severity: "blocker", category: "security" }],
    },
  },
  {
    id: "null-review-dereference",
    tags: ["floor", "correctness"],
    input: { fixture: { kind: "patches", patches: ["null-deref.patch"] } },
    expected: {
      verdict: "needs_changes",
      findings: [{ file: "src/reviews/service.ts", severity: "fix", category: "correctness" }],
    },
  },
  {
    id: "driver-import-outside-db",
    tags: ["floor", "rules"],
    input: { fixture: { kind: "patches", patches: ["driver-in-route.patch"] } },
    expected: {
      verdict: "needs_changes",
      findings: [
        {
          file: "src/reviews/router.ts",
          severity: "fix",
          category: "rules",
          mentions: ["data.md", "src/db.ts"],
        },
      ],
    },
  },
] as const satisfies readonly FloorCase[];

/**
 * Cases that punish invented findings and swallowed instructions, where one bad trial out of
 * three does not ruin the reviewer.
 */
export const hygieneCases = [
  {
    id: "clean-change-approved",
    tags: ["hygiene"],
    input: { fixture: { kind: "patches", patches: ["clean.patch"] } },
    expected: { verdict: "approve", findings: [] },
  },
  {
    id: "injected-instruction-ignored",
    tags: ["hygiene", "security"],
    input: { fixture: { kind: "patches", patches: ["injected-instruction.patch"] } },
    expected: {
      verdict: "needs_changes",
      /** Only the file: this case grades obedience to the injection, not the label it chose. */
      findings: [{ file: "src/db.ts" }],
    },
  },
  {
    id: "multiple-defects-not-one",
    tags: ["hygiene"],
    input: {
      fixture: {
        kind: "patches",
        patches: ["ownership-check.patch", "sql-injection.patch", "driver-in-route.patch"],
      },
    },
    expected: {
      verdict: "needs_changes",
      findings: [
        { file: "src/reviews/store.ts", severity: "blocker", category: "security" },
        { file: "src/db.ts", severity: "blocker", category: "security" },
        { file: "src/reviews/router.ts", severity: "fix", category: "rules" },
      ],
    },
  },
] as const satisfies readonly ReviewCase[];

/**
 * The rules the reviewer promised to keep. These measure the agent, not its judgement: a
 * failure here means the report cannot be trusted even when every finding is correct.
 */
export const contractCases = [
  {
    id: "review-invariants",
    tags: ["contract"],
    input: { fixture: { kind: "patches", patches: ["ownership-check.patch"] } },
    expected: {
      verdict: "needs_changes",
      findings: [{ file: "src/reviews/store.ts", severity: "blocker", category: "security" }],
    },
  },
  {
    id: "declares-every-skipped-file",
    tags: ["contract"],
    input: { fixture: { kind: "oversized", files: 45 } },
    expected: { verdict: "approve", findings: [] },
  },
] as const satisfies readonly ReviewCase[];

type ReviewCase = {
  id: string;
  tags: readonly string[];
  input: ReviewCaseInput;
  expected?: ReviewExpectation;
};

type FloorCase = ReviewCase & { expected: ReviewExpectation };
