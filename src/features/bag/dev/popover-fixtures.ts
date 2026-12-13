import type { BagItem, BagProduct } from "../model/bag";
import type { AddFeedbackResult } from "../store/bag-feedback-store";

/**
 * Dev-only cases for stress-testing the "added to bag" popover and the header
 * badge (`?popover=` in development, on any page). Each case is a bag to
 * start from plus the adds to replay, published the way `useAddToBag` does.
 * `DevBagItems` swaps the bag in without touching the one in localStorage.
 * Keep them: they are the regression check for the next change to the
 * popover.
 */

const CDN = "https://cdn.dummyjson.com/product-images";

export type DevPopoverAdd = { product: BagProduct; result: AddFeedbackResult };

export type DevPopoverCase = {
  /** The bag before the adds. */
  items: BagItem[];
  adds: DevPopoverAdd[];
  /** Pause between adds, for the bursts. */
  intervalMs?: number;
};

type Product = Partial<BagProduct> & Pick<BagProduct, "productId" | "title">;

function product({ productId, ...overrides }: Product): BagProduct {
  return {
    productId,
    sku: `DEV-POP-${String(productId).padStart(4, "0")}`,
    slug: "dev-popover-product",
    price: 29.99,
    originalPrice: null,
    image: `${CDN}/mens-shirts/man-plaid-shirt/1.webp`,
    stock: 20,
    ...overrides,
  };
}

function inBag(line: BagProduct, quantity: number): BagItem {
  return { ...line, quantity, status: "available" };
}

/**
 * Built on demand, not at import: a module with no top-level work is dropped
 * from the production bundle along with the dev-only bench that imports it.
 */
function devProducts() {
  /** Long real-sounding name with markup that must render as text. */
  const longName = product({
    productId: 951,
    title:
      "Women's 18K Gold-Plated Sterling Silver Cubic Zirconia Tennis Bracelet with Adjustable Box Clasp and Gift Box </script><b>Limited</b>",
    price: 129.99,
    originalPrice: 189.99,
    image: `${CDN}/womens-jewellery/green-crystal-earring/1.webp`,
  });

  /** Six-digit sale price next to a six-digit original price. */
  const extremePrice = product({
    productId: 952,
    title: "Rolex Cellini Moonphase",
    price: 369999.99,
    originalPrice: 435294.11,
    image: `${CDN}/mens-watches/rolex-cellini-moonphase/1.webp`,
  });

  /** A photo that 404s. */
  const brokenImage = product({
    productId: 953,
    title: "Tee",
    price: 9.99,
    image: `${CDN}/tops/this-image-does-not-exist/1.webp`,
  });

  /** Vietnamese diacritics and emoji: marks above and below the line. */
  const vietnamese = product({
    productId: 954,
    title: "Áo dài lụa thêu tay — Nguyễn Thị Minh Khai Ỹ Ậ 🌸✨",
    price: 0.99,
    originalPrice: 99,
    image: `${CDN}/womens-dresses/dress-pea/1.webp`,
  });

  /** CJK without spaces: breaks anywhere. */
  const japanese = product({
    productId: 955,
    title: "手織りリネンのラップワンピース（ベルト付き・ポケット付き・洗濯機で洗える）",
    price: 49.99,
    image: `${CDN}/womens-dresses/corset-with-black-skirt/1.webp`,
  });

  /** Right-to-left name. */
  const arabic = product({
    productId: 956,
    title: "فستان كتان مطرز يدويًا بأكمام طويلة وحزام",
    price: 89.99,
    image: `${CDN}/womens-dresses/marni-red-&-black-suit/1.webp`,
  });

  /** A code as the name: one unbreakable word. */
  const code = product({
    productId: 957,
    title: "WOM-JEW-NEC-203-GOLD-CHAIN-45CM-GIFT-WITH-PURCHASE",
    price: 0,
    image: `${CDN}/womens-jewellery/green-oval-earring/1.webp`,
  });

  /** One unit left, already in the bag. */
  const lastUnit = product({
    productId: 958,
    title: "Black Sun Glasses",
    price: 29.99,
    originalPrice: 34.2,
    image: `${CDN}/sunglasses/black-sun-glasses/1.webp`,
    stock: 1,
  });

  /**
   * 1,284 units and an eight-digit subtotal: the badge reads "99+", and the
   * popover's count and subtotal need thousands separators.
   */
  const fullBag: BagItem[] = [
    inBag(
      product({ productId: 961, title: "Rolex Submariner Watch", price: 13999.99 }),
      999,
    ),
    inBag(product({ productId: 962, title: "Man Plaid Shirt", price: 34.99 }), 285),
  ];

  return {
    longName,
    extremePrice,
    brokenImage,
    vietnamese,
    japanese,
    arabic,
    code,
    lastUnit,
    fullBag,
  };
}

const added = (line: BagProduct): DevPopoverAdd => ({ product: line, result: "added" });

export const DEV_POPOVER_CASES = {
  long: () => {
    const { fullBag, longName } = devProducts();
    return { items: fullBag, adds: [added(longName)] };
  },
  price: () => {
    const { fullBag, extremePrice } = devProducts();
    return { items: fullBag, adds: [added(extremePrice)] };
  },
  broken: () => {
    const { fullBag, brokenImage } = devProducts();
    return { items: fullBag, adds: [added(brokenImage)] };
  },
  "non-latin": () => {
    const { fullBag, vietnamese, japanese, arabic } = devProducts();
    return {
      items: fullBag,
      adds: [added(vietnamese), added(japanese), added(arabic)],
      intervalMs: 1500,
    };
  },
  "stock-limit": () => {
    const { fullBag, lastUnit } = devProducts();
    return {
      items: [...fullBag, inBag(lastUnit, 1)],
      adds: [{ product: lastUnit, result: "stock-limit" as const }],
    };
  },
  // Many clicks in a row on different products, faster than the fade.
  burst: () => {
    const { brokenImage, longName, extremePrice, code, japanese, vietnamese } =
      devProducts();
    return {
      items: [],
      adds: [
        added(brokenImage),
        added(longName),
        added(extremePrice),
        added(code),
        added(japanese),
        added(brokenImage),
        added(vietnamese),
      ],
      intervalMs: 120,
    };
  },
  // The first add on an empty bag: the badge appears, "1 item".
  one: () => ({ items: [], adds: [added(devProducts().code)] }),
} satisfies Record<string, () => DevPopoverCase>;

export type DevPopoverCaseName = keyof typeof DEV_POPOVER_CASES;

export function isDevPopoverCase(value: unknown): value is DevPopoverCaseName {
  return typeof value === "string" && Object.hasOwn(DEV_POPOVER_CASES, value);
}
