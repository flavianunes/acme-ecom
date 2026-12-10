import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import * as axeMatchers from "vitest-axe/matchers";

import { server } from "./msw/server";

expect.extend(axeMatchers);

// jsdom does not implement canvas; axe tries to use it for visual checks
// (disabled in src/test/axe.ts) and floods the log with warnings.
// Guarded because some suites (API/HTTP) run in the node environment.
if (typeof HTMLCanvasElement !== "undefined") {
  HTMLCanvasElement.prototype.getContext = () => null;
}

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  if (typeof window !== "undefined") window.localStorage.clear();
});

afterAll(() => {
  server.close();
});
