import { LensClient } from "@anvia/lens";

/**
 * A traced run carries pull request diffs and file contents. That is public code, so payloads
 * are captured outside production, where a bad review has to be explainable from the trace.
 * Production stays on the safe mode: the reviewer's output is the only thing that leaves it.
 */
const captureMode = process.env.NODE_ENV === "production" ? "safe" : "full";

export const lens = new LensClient({
  optional: true,
  serviceName: "pullowl",
});

export const lensObserver = lens.observer({ captureMode });
