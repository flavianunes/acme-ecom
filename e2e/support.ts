import { expect, type Locator, type Page } from "@playwright/test";

/**
 * The header's bag link; its accessible name carries the count. The popover
 * (and its "Ver sacola" link) also lives in this navigation, right after it.
 */
export function bagLink(page: Page) {
  return page
    .getByRole("navigation", { name: "Atalhos da loja" })
    .getByRole("link", { name: /^Sacola/ });
}

/**
 * Opens a page and waits for the bag to hydrate: the header link only gets a
 * count ("Sacola, vazia") once the client has read localStorage, so clicks
 * and key presses after this point reach hydrated controls.
 */
export async function openWithEmptyBag(page: Page, path: string) {
  await page.goto(path);
  await expect(bagLink(page)).toHaveAccessibleName("Sacola, vazia");
}

export function isFocused(target: Locator) {
  return target.evaluate((element) => element === document.activeElement);
}

/** Presses `key` until `target` has focus, so the test only uses the keyboard. */
export async function pressUntilFocused(
  page: Page,
  key: "Tab" | "Shift+Tab",
  target: Locator,
  maxPresses = 100,
) {
  for (let presses = 0; presses < maxPresses; presses++) {
    await page.keyboard.press(key);
    if (await isFocused(target)) return;
  }
  throw new Error(`Target not reached after ${maxPresses} ${key} presses`);
}
