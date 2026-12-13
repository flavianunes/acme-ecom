import AxeBuilder from "@axe-core/playwright";
import {
  type APIRequestContext,
  expect,
  type Locator,
  type Page,
  test,
} from "@playwright/test";

/**
 * Bag flows on the production build. Each test gets a fresh browser context,
 * so every test starts with an empty bag (nothing in localStorage) unless it
 * seeds one.
 */

const PRODUCT_83 = {
  id: 83,
  path: "/produto/blue-black-check-shirt-83-men-fas-blu-083",
  title: "Blue & Black Check Shirt",
};

/** A second product from the same fashion catalog, for a bag with two lines. */
const PRODUCT_84_ID = 84;

const DUMMYJSON_BASE_URL =
  process.env.DUMMYJSON_BASE_URL?.replace(/\/+$/, "") || "https://dummyjson.com";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Mirrors BAG_STORAGE_KEY / BAG_STORAGE_VERSION in features/bag/store/bag-store.ts. */
const BAG_STORAGE_KEY = "acme-bag";
const BAG_STORAGE_VERSION = 2;

const ADDED_TITLE = "Adicionado à sacola";
const STOCK_LIMIT_TITLE = "Você já tem todas as unidades disponíveis";

/** Same formatting as formatPrice in src/lib/format.ts ("US$ 29,99"). */
const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "USD",
});

/** Unit price times quantity, summed in cents like the bag does. */
function formatTotal(price: number, quantity: number) {
  return priceFormatter.format((Math.round(price * 100) * quantity) / 100);
}

/** A bag line as saved in localStorage (BagItem in features/bag/model/bag.ts). */
type SeededLine = {
  productId: number;
  sku: string;
  slug: string;
  title: string;
  price: number;
  originalPrice: number | null;
  image: string;
  quantity: number;
  stock: number;
  status: "available";
};

/**
 * Builds a bag line from the live API, the same source the server reconciles
 * against, so the seeded price never triggers the "price changed" notice.
 */
async function fetchLine(
  request: APIRequestContext,
  productId: number,
  quantity: number | "stock" = 1,
): Promise<SeededLine> {
  const response = await request.get(
    `${DUMMYJSON_BASE_URL}/products/${productId}?select=title,sku,price,stock,thumbnail`,
  );
  expect(response.ok()).toBe(true);
  const product = (await response.json()) as {
    title: string;
    sku: string;
    price: number;
    stock: number;
    thumbnail: string;
  };
  return {
    productId,
    sku: product.sku,
    // Only the line's link uses the slug; lookup is by id.
    slug: product.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    title: product.title,
    price: product.price,
    originalPrice: null,
    image: product.thumbnail,
    quantity: quantity === "stock" ? product.stock : quantity,
    stock: product.stock,
    status: "available",
  };
}

/**
 * Saves a bag before the first page loads. The init script runs on every
 * navigation, so it only writes when nothing is saved yet: a reload keeps
 * what the test changed.
 */
async function seedBag(page: Page, lines: readonly SeededLine[]) {
  const value = JSON.stringify({
    state: { items: lines },
    version: BAG_STORAGE_VERSION,
  });
  await page.addInitScript(
    ({ key, value }) => {
      if (window.localStorage.getItem(key) === null) {
        window.localStorage.setItem(key, value);
      }
    },
    { key: BAG_STORAGE_KEY, value },
  );
}

function itemsLabel(count: number) {
  return `${count} ${count === 1 ? "item" : "itens"}`;
}

/**
 * The header's bag link; its accessible name carries the count. The popover
 * (and its "Ver sacola" link) also lives in this navigation, right after it.
 */
function bagLink(page: Page) {
  return page
    .getByRole("navigation", { name: "Atalhos da loja" })
    .getByRole("link", { name: /^Sacola/ });
}

/**
 * Opens a page and waits for the bag to hydrate: the header link only gets a
 * count ("Sacola, vazia") once the client has read localStorage, so clicks
 * after this point reach hydrated buttons.
 */
async function openWithEmptyBag(page: Page, path: string) {
  await page.goto(path);
  await expect(bagLink(page)).toHaveAccessibleName("Sacola, vazia");
}

/** The "added to bag" popover (Radix popover, role dialog) by its title. */
function popover(page: Page, title = ADDED_TITLE) {
  return page.getByRole("dialog", { name: title });
}

function pdpAddButton(page: Page) {
  return page.getByRole("button", { name: "Adicionar à sacola", exact: true });
}

function bagList(page: Page) {
  return page.getByRole("list", { name: "Itens da sacola" });
}

function quantityOf(page: Page, title: string) {
  return page.getByRole("group", { name: `Quantidade de ${title}` });
}

/** The summary's subtotal: the last value of its definition list. */
function subtotal(page: Page) {
  return page.getByRole("region", { name: "Resumo" }).getByRole("definition").last();
}

/**
 * The /sacola heading, which carries the count for screen readers ("Sacola,
 * 2 itens" with the count in a visually hidden span, hence the loose spacing).
 */
function bagHeading(page: Page, count: number) {
  return page.getByRole("heading", {
    level: 1,
    name: new RegExp(`^Sacola\\s*,\\s*${itemsLabel(count)}$`),
  });
}

/** Waits for /sacola to render the saved lines (it shows a skeleton until then). */
async function openBag(page: Page, count: number) {
  await page.goto("/sacola");
  await expect(bagHeading(page, count)).toBeVisible();
  await expect(bagList(page)).toBeVisible();
}

function isFocused(target: Locator) {
  return target.evaluate((element) => element === document.activeElement);
}

/** Presses `key` until `target` has focus, so the test only uses the keyboard. */
async function pressUntilFocused(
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

/** The feedback shown when the bag already holds every unit in stock. */
async function expectStockLimitFeedback(page: Page) {
  await expect(popover(page, STOCK_LIMIT_TITLE)).toBeVisible();
}

/**
 * Scans once every finite animation has ended: a popover or a line caught
 * mid-fade has a lighter color than the one the customer reads, and axe would
 * flag that contrast.
 */
async function expectNoAxeViolations(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  );
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations).toEqual([]);
}

test.describe("adding to the bag", () => {
  test("adding product 83 on its page opens the popover, and Ver sacola shows the item and the subtotal", async ({
    page,
    request,
  }) => {
    const { price } = await fetchLine(request, PRODUCT_83.id);
    await openWithEmptyBag(page, PRODUCT_83.path);

    await pdpAddButton(page).click();

    const added = popover(page);
    await expect(added).toBeVisible();
    await expect(added).toContainText(PRODUCT_83.title);
    await expect(bagLink(page)).toHaveAccessibleName("Sacola, 1 item");

    await added.getByRole("link", { name: "Ver sacola" }).click();

    await expect(page).toHaveURL(/\/sacola$/);
    await expect(added).toBeHidden();
    await expect(
      bagList(page).getByRole("link", { name: PRODUCT_83.title }),
    ).toBeVisible();
    await expect(subtotal(page)).toHaveText(formatTotal(price, 1));
  });

  test("quick add on the storefront card opens the popover and raises the header count", async ({
    page,
  }) => {
    await openWithEmptyBag(page, "/");
    const quickAdds = page.getByRole("button", { name: /^Adicionar .+ à sacola$/ });
    const first = quickAdds.nth(0);
    const firstTitle = (await first.getAttribute("aria-label"))!.replace(
      /^Adicionar (.+) à sacola$/,
      "$1",
    );

    await first.click();

    await expect(popover(page)).toContainText(firstTitle);
    await expect(bagLink(page)).toHaveAccessibleName("Sacola, 1 item");

    await quickAdds.nth(1).click();

    await expect(popover(page)).toContainText("Sacola · 2 itens");
    await expect(bagLink(page)).toHaveAccessibleName("Sacola, 2 itens");
  });

  test("does not go above the stock and the popover explains why", async ({
    page,
    request,
  }) => {
    const line = await fetchLine(request, PRODUCT_83.id, "stock");
    await seedBag(page, [line]);
    const fullBag = `Sacola, ${itemsLabel(line.stock)}`;

    await page.goto(PRODUCT_83.path);
    await expect(bagLink(page)).toHaveAccessibleName(fullBag);

    await pdpAddButton(page).click();

    await expectStockLimitFeedback(page);
    await expect(bagLink(page)).toHaveAccessibleName(fullBag);
  });
});

test.describe("bag page", () => {
  test("on /sacola, + and - change the subtotal and - is disabled at one unit", async ({
    page,
    request,
  }) => {
    const line = await fetchLine(request, PRODUCT_83.id);
    await seedBag(page, [line]);
    await openBag(page, 1);
    const quantity = quantityOf(page, line.title);
    const decrease = quantity.getByRole("button", { name: /^Diminuir/ });
    const increase = quantity.getByRole("button", { name: /^Aumentar/ });

    await expect(decrease).toHaveAttribute("aria-disabled", "true");
    await expect(subtotal(page)).toHaveText(formatTotal(line.price, 1));

    await increase.click();

    await expect(quantity).toHaveText("2");
    await expect(subtotal(page)).toHaveText(formatTotal(line.price, 2));
    await expect(decrease).toHaveAttribute("aria-disabled", "false");

    await decrease.click();

    await expect(quantity).toHaveText("1");
    await expect(subtotal(page)).toHaveText(formatTotal(line.price, 1));
    await expect(decrease).toHaveAttribute("aria-disabled", "true");
  });

  test("remove opens a dialog: Cancelar keeps the item, Remover removes it and shows the empty state with Novidades", async ({
    page,
    request,
  }) => {
    const line = await fetchLine(request, PRODUCT_83.id);
    await seedBag(page, [line]);
    await openBag(page, 1);
    const removeLine = page.getByRole("button", { name: `Remover ${line.title}` });
    const confirmation = page.getByRole("alertdialog", {
      name: `Remover ${line.title} da sacola?`,
    });

    await removeLine.click();
    await confirmation.getByRole("button", { name: "Cancelar" }).click();

    await expect(confirmation).toBeHidden();
    await expect(bagList(page).getByRole("link", { name: line.title })).toBeVisible();

    await removeLine.click();
    await confirmation.getByRole("button", { name: "Remover", exact: true }).click();

    await expect(
      page.getByRole("heading", { name: "Sua sacola está vazia" }),
    ).toBeVisible();
    const newArrivals = page.getByRole("region", { name: "Novidades" });
    await expect(newArrivals).toBeVisible();
    await expect(newArrivals.getByRole("listitem").first()).toBeVisible();
    await expect(bagLink(page)).toHaveAccessibleName("Sacola, vazia");
  });

  test("reloading /sacola keeps items and quantities", async ({ page, request }) => {
    const shirt = await fetchLine(request, PRODUCT_83.id);
    const other = await fetchLine(request, PRODUCT_84_ID, 2);
    await seedBag(page, [shirt, other]);
    await openBag(page, 3);

    await quantityOf(page, shirt.title)
      .getByRole("button", { name: /^Aumentar/ })
      .click();
    await expect(quantityOf(page, shirt.title)).toHaveText("2");

    await page.reload();

    await expect(bagHeading(page, 4)).toBeVisible();
    await expect(quantityOf(page, shirt.title)).toHaveText("2");
    await expect(quantityOf(page, other.title)).toHaveText("2");
    await expect(subtotal(page)).toHaveText(
      priceFormatter.format(
        (Math.round(shirt.price * 100) * 2 + Math.round(other.price * 100) * 2) / 100,
      ),
    );
    await expect(bagLink(page)).toHaveAccessibleName("Sacola, 4 itens");
  });
});

test.describe("keyboard only", () => {
  test("the whole flow works with the keyboard only, including Esc to close the popover", async ({
    page,
  }) => {
    await openWithEmptyBag(page, PRODUCT_83.path);
    const addButton = pdpAddButton(page);
    const added = popover(page);

    // Add with Enter and Space; the popover opens without taking the focus.
    await pressUntilFocused(page, "Tab", addButton);
    await page.keyboard.press("Enter");
    await expect(added).toBeVisible();
    await expect(addButton).toBeFocused();
    await page.keyboard.press("Space");
    await expect(bagLink(page)).toHaveAccessibleName("Sacola, 2 itens");

    // Going back from the page, the popover is the first stop before the
    // categories.
    await pressUntilFocused(
      page,
      "Shift+Tab",
      added.getByRole("link", { name: "Ver sacola" }),
    );

    // It sits right after the bag link: Shift+Tab off its first control goes
    // back to the link, and Tab from the link enters it again.
    await pressUntilFocused(page, "Shift+Tab", bagLink(page));
    await expect(added).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(added.getByRole("button", { name: "Fechar" })).toBeFocused();

    // Esc closes it with the focus back on the link.
    await page.keyboard.press("Escape");
    await expect(added).toBeHidden();
    await expect(bagLink(page)).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/sacola$/);
    await expect(bagHeading(page, 2)).toBeVisible();

    // Stepper: + with Enter, - with Space.
    const quantity = quantityOf(page, PRODUCT_83.title);
    await pressUntilFocused(
      page,
      "Tab",
      quantity.getByRole("button", { name: /^Aumentar/ }),
    );
    await page.keyboard.press("Enter");
    await expect(quantity).toHaveText("3");
    await page.keyboard.press("Shift+Tab");
    await expect(quantity.getByRole("button", { name: /^Diminuir/ })).toBeFocused();
    await page.keyboard.press("Space");
    await expect(quantity).toHaveText("2");

    // Remove: Esc cancels with the focus back on the trigger, then confirm.
    const removeLine = page.getByRole("button", { name: `Remover ${PRODUCT_83.title}` });
    const confirmation = page.getByRole("alertdialog");
    await pressUntilFocused(page, "Shift+Tab", removeLine);
    await page.keyboard.press("Enter");
    await expect(confirmation.getByRole("button", { name: "Cancelar" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(confirmation).toBeHidden();
    await expect(removeLine).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(confirmation.getByRole("button", { name: "Cancelar" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      confirmation.getByRole("button", { name: "Remover", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(
      page.getByRole("heading", { name: "Sua sacola está vazia" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await expect(bagLink(page)).toHaveAccessibleName("Sacola, vazia");
  });
});

test.describe("accessibility", () => {
  test("storefront has no WCAG A/AA violations", async ({ page }) => {
    await openWithEmptyBag(page, "/");
    await expectNoAxeViolations(page);
  });

  test("product page has no WCAG A/AA violations", async ({ page }) => {
    await openWithEmptyBag(page, PRODUCT_83.path);
    await expectNoAxeViolations(page);
  });

  test("product page with the popover open has no WCAG A/AA violations", async ({
    page,
  }) => {
    await openWithEmptyBag(page, PRODUCT_83.path);
    await pdpAddButton(page).click();
    // The pointer on the popover pauses its 5s countdown during the scan.
    await popover(page).hover();
    await expect(popover(page)).toBeVisible();

    await expectNoAxeViolations(page);
    await expect(popover(page)).toBeVisible();
  });

  test("/sacola has no WCAG A/AA violations with items", async ({ page, request }) => {
    await seedBag(page, [
      await fetchLine(request, PRODUCT_83.id),
      await fetchLine(request, PRODUCT_84_ID),
    ]);
    await openBag(page, 2);
    await expectNoAxeViolations(page);
  });

  test("/sacola has no WCAG A/AA violations when empty", async ({ page }) => {
    await openWithEmptyBag(page, "/sacola");
    await expect(
      page.getByRole("heading", { name: "Sua sacola está vazia" }),
    ).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test("/sacola with the popover open has no WCAG A/AA violations", async ({ page }) => {
    await openWithEmptyBag(page, "/sacola");
    const newArrivals = page.getByRole("region", { name: "Novidades" });

    await newArrivals
      .getByRole("button", { name: /^Adicionar .+ à sacola$/ })
      .first()
      .click();
    await popover(page).hover();
    await expect(bagList(page)).toBeVisible();

    await expectNoAxeViolations(page);
    await expect(popover(page)).toBeVisible();
  });
});
