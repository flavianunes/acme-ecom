/* eslint-disable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
import "vitest";
import type { AxeMatchers } from "vitest-axe/matchers";

// vitest-axe still augments the legacy global `Vi` namespace, so register the
// matcher types on the `vitest` module explicitly.
declare module "vitest" {
  interface Assertion<T = unknown> extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
