import { DemoVisionProvider } from "./demo-provider";
import type { VisionProvider } from "./types";

export * from "./types";

let provider: VisionProvider | null = null;

/**
 * Provider factory. Phase 1 ships only the demo provider. In Phase 2 the
 * server picks a real provider from AI_PROVIDER / AI_MODEL env vars, and
 * analysis runs server-side so players can't tamper with verdicts.
 */
export function getVisionProvider(): VisionProvider {
  if (!provider) provider = new DemoVisionProvider();
  return provider;
}
