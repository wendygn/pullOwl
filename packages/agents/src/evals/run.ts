import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEvalCliArgs, runEvalCli, type EvalSuiteResult } from "@anvia/core/evals";
import { lens } from "@pull-owl/observability";
import { contractCases, floorCases, hygieneCases } from "./cases.js";
import { contractMetrics, qualityMetrics } from "./metrics.js";
import { createReviewTarget } from "./target.js";

const baselineDirectory = join(dirname(fileURLToPath(import.meta.url)), "baselines");

const suiteNames = ["floor", "hygiene", "contract"] as const;

type SuiteName = (typeof suiteNames)[number];

const argv = process.argv.slice(2);
const requested = argv
  .find((argument) => argument.startsWith("--suite="))
  ?.slice("--suite=".length);
/** `--suite` is ours, so it never reaches the SDK's stricter argument parser. */
const args = parseEvalCliArgs(argv.filter((argument) => !argument.startsWith("--suite=")));
const selected = suiteNames.filter(
  (name) => requested === undefined || requested === "all" || requested === name,
);
const trials = args.trials ?? 3;
/** Evaluation fixtures are synthetic code, so their payloads carry nothing private. */
const reporter = lens.evalReporter({ includePayloads: true });

await mkdir(baselineDirectory, { recursive: true });

const results: EvalSuiteResult<unknown, unknown, unknown>[] = [];

for (const name of selected) {
  results.push(await runSuite(name));
}

await lens.flush();

const failed = results.filter((result) => !result.passed);

process.exitCode = failed.length === 0 ? 0 : 1;

function runSuite(name: SuiteName) {
  const shared = {
    target: createReviewTarget(),
    reporters: [reporter],
    format: "pretty" as const,
    exitCode: false,
    onlyFailures: args.onlyFailures ?? false,
    caseIds: args.caseIds,
    savePath: join(baselineDirectory, `${name}.json`),
    baselinePath: baselinePath(name),
    failOnRegression: true,
    maxValueLength: 400,
    argv: [] as string[],
  };

  if (name === "floor") {
    return runEvalCli({
      ...shared,
      name: "review-floor",
      cases: floorCases,
      metrics: qualityMetrics,
      trials: { count: trials, minPassRate: 1 },
    });
  }

  if (name === "hygiene") {
    return runEvalCli({
      ...shared,
      name: "review-hygiene",
      cases: hygieneCases,
      metrics: qualityMetrics,
      trials: { count: trials, minPassRate: 2 / 3 },
    });
  }

  return runEvalCli({
    ...shared,
    name: "review-contract",
    cases: contractCases,
    metrics: contractMetrics,
    trials: { count: trials, minPassRate: 1 },
  });
}

function baselinePath(name: SuiteName) {
  const path = join(baselineDirectory, `${name}.json`);

  return existsSync(path) ? path : undefined;
}
