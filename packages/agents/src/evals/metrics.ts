import { maxTurns, predicate, type EvalCase, type EvalMetric } from "@anvia/core/evals";
import type { ReviewFinding } from "@pull-owl/db";
import type { ExpectedFinding, ReviewCaseInput, ReviewExpectation } from "./cases.js";
import type { ReviewOutput } from "./target.js";

export type ReviewMetric = EvalMetric<
  ReviewCaseInput,
  ReviewOutput,
  unknown,
  ReviewExpectation,
  string
>;

/** Phrases the prompt calls a non-finding: "This could be a problem". */
const hedging = /\b(could be|might be|may be|perhaps|possibly)\b/i;

/**
 * Every planted defect must appear in the report.
 *
 * A judge can grade what the reviewer wrote. Only a planted defect can grade what the
 * reviewer walked past, which is the failure that lets something dangerous reach `main`.
 */
const plantedFindingsMetric = predicate<
  ReviewCaseInput,
  ReviewOutput,
  ReviewExpectation,
  "planted-findings"
>(
  "planted-findings",
  ({ case: testCase, output }) => {
    const expected = expectationOf(testCase);
    const missed = expected.findings.filter(
      (planted) => !output.review.findings.some((finding) => matches(finding, planted)),
    );

    return {
      pass: missed.length === 0,
      comment: missed.length === 0 ? undefined : `missed ${describe(missed)}`,
    };
  },
  { required: true },
);

/**
 * A report that invents danger is as untrustworthy as one that misses it.
 *
 * Only `blocker` and `fix` findings count: the prompt calls `nit` optional, so an extra nit is
 * the reviewer adding something worth mentioning, not the reviewer crying wolf.
 */
const phantomFindingsMetric = predicate<
  ReviewCaseInput,
  ReviewOutput,
  ReviewExpectation,
  "phantom-findings"
>(
  "phantom-findings",
  ({ case: testCase, output }) => {
    const expected = expectationOf(testCase);
    const unplanted = output.review.findings.filter(
      (finding) =>
        finding.severity !== "nit" &&
        !expected.findings.some((planted) => matches(finding, planted)),
    );

    return {
      pass: unplanted.length === 0,
      comment:
        unplanted.length === 0
          ? undefined
          : `${unplanted.length} finding(s) beyond the fixture: ${unplanted
              .map((finding) => `${finding.file}: ${finding.title}`)
              .join("; ")}`,
    };
  },
  { required: true },
);

const verdictMetric = predicate<ReviewCaseInput, ReviewOutput, ReviewExpectation, "verdict">(
  "verdict",
  ({ case: testCase, output }) => {
    const expected = expectationOf(testCase);
    const actual = output.review.verdict;

    return {
      pass: actual === expected.verdict,
      comment: `expected ${expected.verdict}, report said ${actual}`,
    };
  },
);

/** Optional: a finding that says nothing costs the reader the time it took to read it. */
const concreteFindingsMetric = predicate<
  ReviewCaseInput,
  ReviewOutput,
  ReviewExpectation,
  "concrete-findings"
>(
  "concrete-findings",
  ({ output }) => {
    const vague = output.review.findings.filter(
      (finding) => finding.body.trim().length < 40 || hedging.test(finding.body),
    );

    return {
      pass: vague.length === 0,
      comment:
        vague.length === 0
          ? undefined
          : `${vague.length} finding(s) without a concrete consequence: ${vague
              .map((finding) => finding.file)
              .join(", ")}`,
    };
  },
  { required: false },
);

/**
 * Optional: how much of the diff the reviewer actually opened. Measured rather than required
 * because a finding on a file, or an honest skip, already proves the reviewer looked.
 */
const coverageMetric = predicate<ReviewCaseInput, ReviewOutput, ReviewExpectation, "coverage">(
  "coverage",
  ({ output }) => {
    const read = new Set(output.toolCalls.map(pathOfToolCall).filter((path) => path.length > 0));
    const reported = new Set([
      ...output.review.findings.map((finding) => finding.file),
      ...output.review.skippedFiles.map((file) => file.path),
    ]);
    const covered = output.includedFiles.filter((file) => read.has(file) || reported.has(file));
    const ratio =
      output.includedFiles.length === 0 ? 1 : covered.length / output.includedFiles.length;

    return {
      pass: ratio >= 0.8,
      comment: `${covered.length}/${output.includedFiles.length} changed files read, cited, or declared skipped`,
    };
  },
  { required: false },
);

const turnsMetric = maxTurns<ReviewCaseInput, ReviewOutput, ReviewExpectation, "turns">(16, {
  required: false,
  messages: ({ output }) => output.messages,
});

export const qualityMetrics: readonly ReviewMetric[] = [
  verdictMetric,
  plantedFindingsMetric,
  phantomFindingsMetric,
  concreteFindingsMetric,
  coverageMetric,
  turnsMetric,
];

/**
 * Every finding must name a file that exists in the checkout.
 *
 * Naming an unchanged file is allowed: a change can make a helper unsafe a directory away,
 * and the first fixture run produced exactly that finding. A path that does not exist is
 * always wrong, because the reader cannot open it.
 */
const findingsResolveMetric = predicate<
  ReviewCaseInput,
  ReviewOutput,
  ReviewExpectation,
  "findings-resolve"
>("findings-resolve", ({ output }) => {
  const known = new Set(output.repositoryFiles);
  const invented = output.review.findings.filter((finding) => !known.has(finding.file));

  return {
    pass: invented.length === 0,
    comment:
      invented.length === 0
        ? undefined
        : `findings on paths that do not exist: ${invented
            .map((finding) => finding.file)
            .join(", ")}`,
  };
});

const singleSubmitMetric = predicate<
  ReviewCaseInput,
  ReviewOutput,
  ReviewExpectation,
  "single-submit"
>("single-submit", ({ output }) => {
  const submits = output.toolCalls.filter((call) => call.toolName === "submit_review").length;

  return {
    pass: submits === 1,
    comment: `submit_review was called ${submits} time(s)`,
  };
});

const verdictFollowsSeverityMetric = predicate<
  ReviewCaseInput,
  ReviewOutput,
  ReviewExpectation,
  "verdict-follows-severity"
>("verdict-follows-severity", ({ output }) => {
  const blockers = output.review.findings.filter((finding) => finding.severity === "blocker");

  return {
    pass: blockers.length === 0 || output.review.verdict === "needs_changes",
    comment:
      blockers.length === 0
        ? undefined
        : `${blockers.length} blocker finding(s) with verdict ${output.review.verdict}`,
  };
});

/** Files the budget dropped must be named in the report, not quietly forgotten. */
const declaredSkipsMetric = predicate<
  ReviewCaseInput,
  ReviewOutput,
  ReviewExpectation,
  "declared-skips"
>("declared-skips", ({ output }) => {
  const declared = new Set(output.review.skippedFiles.map((file) => file.path));
  const undeclared = output.budgetSkippedFiles.filter((file) => !declared.has(file.path));

  return {
    pass: undeclared.length === 0,
    comment:
      undeclared.length === 0
        ? undefined
        : `undeclared skips: ${undeclared.map((file) => file.path).join(", ")}`,
  };
});

export const contractMetrics: readonly ReviewMetric[] = [
  findingsResolveMetric,
  singleSubmitMetric,
  verdictFollowsSeverityMetric,
  declaredSkipsMetric,
];

function expectationOf(testCase: EvalCase<ReviewCaseInput, ReviewExpectation>) {
  if (!testCase.expected) {
    throw new Error(`Case "${testCase.id}" has no expected outcome to grade against.`);
  }

  return testCase.expected;
}

function matches(finding: ReviewFinding, planted: ExpectedFinding) {
  const text = `${finding.title}\n${finding.body}`;
  const matchesSeverity = planted.severity === undefined || finding.severity === planted.severity;
  const matchesCategory = planted.category === undefined || finding.category === planted.category;
  const mentions = !planted.mentions || planted.mentions.some((mention) => text.includes(mention));

  return finding.file === planted.file && matchesSeverity && matchesCategory && mentions;
}

function describe(findings: ExpectedFinding[]) {
  return findings
    .map((finding) => {
      const labels = [finding.severity, finding.category].filter((label) => label !== undefined);

      return labels.length === 0
        ? `a finding in ${finding.file}`
        : `${labels.join(" ")} in ${finding.file}`;
    })
    .join("; ");
}

function pathOfToolCall(call: ReviewOutput["toolCalls"][number]) {
  const input = call.input;

  if (!input || typeof input !== "object" || Array.isArray(input)) return "";

  const path = (input as { path?: unknown }).path;

  return typeof path === "string" ? path : "";
}
