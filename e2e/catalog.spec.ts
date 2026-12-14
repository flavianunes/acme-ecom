import { expect, type Page, test } from "@playwright/test";

import { openWithEmptyBag, pressUntilFocused } from "./support";

/**
 * Storefront flows on the production build, against the live DummyJSON
 * catalog. Counts that depend on the catalog size are matched loosely; the
 * page sizes (21, then 20 more) are the storefront's own.
 */

const FIRST_PAGE_SIZE = 21;
const LOAD_MORE_SIZE = 20;

/**
 * `<Activity>` keeps hidden copies of the routes visited before, so every
 * locator that is not role based only counts what is on screen.
 */
function products(page: Page) {
  return page.locator("main li[data-product-index]").filter({ visible: true });
}

/** The name link of the product at `index` (0-based), where "Ver mais" puts focus. */
function productLink(page: Page, index: number) {
  return page
    .locator(`main [data-product-index="${index}"] h2 a`)
    .filter({ visible: true });
}

function pageHeading(page: Page) {
  return page.getByRole("heading", { level: 1 });
}

function categoryLink(page: Page, name: string) {
  return page
    .getByRole("navigation", { name: "Categorias", exact: true })
    .getByRole("link", { name, exact: true });
}

function sortSelect(page: Page) {
  return page.getByRole("combobox", { name: "Ordenar por" });
}

function loadMore(page: Page) {
  return page.getByRole("link", { name: "Ver mais produtos" });
}

/** The search toggle (`<summary>`), named "Buscar" while closed. */
function searchToggle(page: Page) {
  return page.locator("header summary");
}

function searchBox(page: Page) {
  return page.getByRole("searchbox", { name: "Buscar produtos" });
}

test.describe("filters and pagination", () => {
  test("a category and a sort go into the URL, and a reload keeps both", async ({
    page,
  }) => {
    await openWithEmptyBag(page, "/");
    await expect(categoryLink(page, "Novidades")).toHaveAttribute("aria-current", "page");

    await categoryLink(page, "Tops").click();

    await expect(page).toHaveURL(/\/\?categoria=tops$/);
    await expect(pageHeading(page)).toHaveText("Tops");
    await expect(categoryLink(page, "Tops")).toHaveAttribute("aria-current", "page");
    await expect(categoryLink(page, "Novidades")).not.toHaveAttribute("aria-current");

    await sortSelect(page).selectOption({ label: "Menor preço" });

    await expect(page).toHaveURL(/\/\?categoria=tops&ordem=menor-preco$/);
    const sorted = await products(page).locator("h2").allInnerTexts();
    expect(sorted.length).toBeGreaterThan(0);

    await page.reload();

    await expect(pageHeading(page)).toHaveText("Tops");
    await expect(categoryLink(page, "Tops")).toHaveAttribute("aria-current", "page");
    await expect(sortSelect(page)).toHaveValue("menor-preco");
    await expect(products(page).locator("h2")).toHaveText(sorted);
  });

  test("Ver mais adds the next products below the ones on screen and focuses the first new one", async ({
    page,
  }) => {
    await openWithEmptyBag(page, "/");
    await expect(products(page)).toHaveCount(FIRST_PAGE_SIZE);
    const firstPage = await products(page).locator("h2").allInnerTexts();

    await loadMore(page).click();

    await expect(page).toHaveURL(/\/\?pagina=2$/);
    await expect(products(page)).toHaveCount(FIRST_PAGE_SIZE + LOAD_MORE_SIZE);
    await expect(productLink(page, FIRST_PAGE_SIZE)).toBeFocused();
    // Cumulative: the first batch is still there, in the same order.
    await expect(products(page).locator("h2").first()).toHaveText(firstPage[0]);
    expect(
      (await products(page).locator("h2").allInnerTexts()).slice(0, FIRST_PAGE_SIZE),
    ).toEqual(firstPage);
    await expect(
      page.getByText(
        new RegExp(`^Mostrando ${FIRST_PAGE_SIZE + LOAD_MORE_SIZE} de \\d+ produtos$`),
      ),
    ).toBeVisible();
  });

  test("a search with no results shows the empty state, and Limpar busca goes back to every product", async ({
    page,
  }) => {
    await openWithEmptyBag(page, "/");

    await searchToggle(page).click();
    await searchBox(page).fill("xyzzy");
    await searchBox(page).press("Enter");

    await expect(page).toHaveURL(/\/\?q=xyzzy$/);
    await expect(pageHeading(page)).toHaveText("“xyzzy”");
    await expect(
      page.getByRole("heading", { level: 2, name: "Nenhum produto encontrado" }),
    ).toBeVisible();
    await expect(products(page)).toHaveCount(0);
    await expect(sortSelect(page)).toHaveCount(0);
    await expect(loadMore(page)).toHaveCount(0);

    await page.getByRole("link", { name: "Limpar busca" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(pageHeading(page)).toHaveText("Novidades");
    await expect(products(page)).toHaveCount(FIRST_PAGE_SIZE);
  });
});

test.describe("keyboard only", () => {
  test("skip link, sort, Ver mais, search and category work with the keyboard, and focus follows", async ({
    page,
  }) => {
    await openWithEmptyBag(page, "/");
    // The products stream in after the header: wait for them before tabbing.
    await expect(sortSelect(page)).toBeVisible();

    // The skip link is the first stop and jumps over the header: the next Tab
    // lands on the first control of the content.
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Pular para o conteúdo" });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(sortSelect(page)).toBeFocused();

    // Typing picks an option on a closed select; focus stays on it.
    await page.keyboard.type("Maior");
    await expect(page).toHaveURL(/\/\?ordem=maior-preco$/);
    await expect(sortSelect(page)).toHaveValue("maior-preco");
    await expect(sortSelect(page)).toBeFocused();

    await pressUntilFocused(page, "Tab", loadMore(page));
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/\?ordem=maior-preco&pagina=2$/);
    await expect(productLink(page, FIRST_PAGE_SIZE)).toBeFocused();

    // A search moves focus to the results heading.
    await pressUntilFocused(page, "Shift+Tab", searchToggle(page), 200);
    await page.keyboard.press("Enter");
    await expect(searchBox(page)).toBeFocused();
    await page.keyboard.type("shirt");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/\?q=shirt$/);
    await expect(pageHeading(page)).toHaveText("“shirt”");
    await expect(pageHeading(page)).toBeFocused();
    await expect(searchBox(page)).toBeHidden();

    // So does a category.
    await pressUntilFocused(page, "Shift+Tab", categoryLink(page, "Tops"));
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/\?categoria=tops$/);
    await expect(pageHeading(page)).toHaveText("Tops");
    await expect(pageHeading(page)).toBeFocused();
  });
});
