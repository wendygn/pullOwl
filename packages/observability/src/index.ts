import { LensClient } from "@anvia/lens";

export const lens = new LensClient({
  optional: true,
  serviceName: "pullowl",
});

export const lensObserver = lens.observer({ captureMode: "safe" });
