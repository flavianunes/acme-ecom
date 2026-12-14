import { expect, type Page, test } from "@playwright/test";

import { openWithEmptyBag, pressUntilFocused } from "./support";

/**
 * Product page flows on the production build, against the live DummyJSON
 * catalog.
 */

const PRODUCT_83 = {
  path: "/produto/blue-black-check-shirt-83-men-fas-blu-083",
  title: "Blue & Black Check Shirt",
};

/**
 * Each run asks for a slug the server has never answered, so the status
 * comes from resolving the product, not from a cached response.
 */
function unseenSlug() {
  return `old-name-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function pageHeading(page: Page) {
  return page.getByRole("heading", { level: 1 });
}

function thumbnails(page: Page) {
  return page.getByRole("button", { name: /^Foto \d+ de \d+$/ });
}

function thumbnail(page: Page, index: number, count: number) {
  return page.getByRole("button", { name: `Foto ${index} de ${count}`, exact: true });
}

/** The photo (1-based) the track is scrolled to; each one is as wide as the track. */
function shownPhoto(page: Page) {
  return page
    .getByRole("region", { name: "Fotos do produto" })
    .evaluate((track) => Math.round(track.scrollLeft / track.clientWidth) + 1);
}

/** The current thumbnail is the only one in the Tab order and the one marked current. */
async function expectCurrentPhoto(page: Page, index: number, count: number) {
  const current = thumbnail(page, index, count);
  await expect(current).toBeFocused();
  await expect(current).toHaveAttribute("aria-current", "true");
  await expect(current).toHaveAttribute("tabindex", "0");
  await expect(thumbnails(page).and(page.locator('[tabindex="0"]'))).toHaveCount(1);
  await expect.poll(() => shownPhoto(page)).toBe(index);
}

test.describe("product address", () => {
  test("an outdated slug answers 308 to the canonical URL, and the browser lands there", async ({
    page,
    request,
  }) => {
    const oldPath = `/produto/${unseenSlug()}-83-men-fas-blu-083`;

    const response = await request.get(oldPath, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe(PRODUCT_83.path);

    await page.goto(`/produto/${unseenSlug()}-83-men-fas-blu-083`);
    await expect(page).toHaveURL(new RegExp(`${PRODUCT_83.path}$`));
    await expect(pageHeading(page)).toHaveText(PRODUCT_83.title);
  });

  test("an id that does not exist answers 404 with the not-found page", async ({
    page,
  }) => {
    const response = await page.goto(`/produto/${unseenSlug()}-99999-xxx-xxx-xxx-000`);

    expect(response?.status()).toBe(404);
    await expect(pageHeading(page)).toHaveText("Produto não encontrado");
    await expect(page).toHaveTitle(/Produto não encontrado/);

    await page.getByRole("link", { name: "Ver a vitrine" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(pageHeading(page)).toHaveText("Novidades");
  });
});

test.describe("gallery", () => {
  test("arrows, Home and End move between thumbnails and show the photo", async ({
    page,
  }) => {
    await openWithEmptyBag(page, PRODUCT_83.path);
    const count = await thumbnails(page).count();
    expect(count).toBeGreaterThan(2);

    // One Tab stop for the whole row: the current thumbnail.
    await pressUntilFocused(page, "Tab", thumbnail(page, 1, count));
    await expectCurrentPhoto(page, 1, count);

    await page.keyboard.press("ArrowRight");
    await expectCurrentPhoto(page, 2, count);

    await page.keyboard.press("End");
    await expectCurrentPhoto(page, count, count);

    // The arrows wrap around at both ends.
    await page.keyboard.press("ArrowRight");
    await expectCurrentPhoto(page, 1, count);
    await page.keyboard.press("ArrowLeft");
    await expectCurrentPhoto(page, count, count);

    await page.keyboard.press("Home");
    await expectCurrentPhoto(page, 1, count);

    // Tab leaves the row instead of walking through every thumbnail.
    await page.keyboard.press("Tab");
    await expect(thumbnails(page).and(page.locator(":focus"))).toHaveCount(0);
  });
});

test.describe("focus after navigating", () => {
  test("opening a product moves focus to its h1, and going back focuses the visible h1 again", async ({
    page,
  }) => {
    await openWithEmptyBag(page, "/");
    const card = page.locator('main [data-product-index="1"] h2 a');
    const title = (await card.innerText()).trim();

    await card.click();

    await expect(page).toHaveURL(/\/produto\//);
    await expect(pageHeading(page)).toHaveText(title);
    await expect(pageHeading(page)).toBeFocused();

    // A second product, then back: the first product's page comes back from
    // the hidden copy and focus goes to its h1, not to a hidden one.
    const related = page
      .getByRole("region", { name: "Você também pode gostar" })
      .getByRole("heading")
      .getByRole("link")
      .first();
    const relatedTitle = (await related.innerText()).trim();
    await related.click();
    await expect(pageHeading(page)).toHaveText(relatedTitle);
    await expect(pageHeading(page)).toBeFocused();

    await page.goBack();

    await expect(pageHeading(page)).toHaveText(title);
    await expect(pageHeading(page)).toBeFocused();
    const focused = page.locator(":focus");
    await expect(focused).toBeVisible();
    await expect(focused).toHaveText(title);

    await page.goBack();

    await expect(pageHeading(page)).toHaveText("Novidades");
    await expect(pageHeading(page)).toBeFocused();
  });
});
