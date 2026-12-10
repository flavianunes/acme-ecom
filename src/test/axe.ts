import { configureAxe } from "vitest-axe";

/**
 * axe-core configured for the project accessibility target (WCAG 2.2 AA).
 *
 * jsdom has no layout engine, so rules that depend on rendering (color
 * contrast, target size) are disabled here and covered by the Playwright
 * suite running in a real browser.
 */
export const axe = configureAxe({
  runOnly: {
    type: "tag",
    values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
  },
  rules: {
    "color-contrast": { enabled: false },
    "target-size": { enabled: false },
    // Components are rendered in isolation, without the page landmarks.
    region: { enabled: false },
  },
});
