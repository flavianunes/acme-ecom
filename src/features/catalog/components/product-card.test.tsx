import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";
import { makeProduct } from "@/test/fixtures/products";

import { ProductCard } from "./product-card";
import { ProductPrice } from "./product-price";

const shirt = makeProduct({ id: 83 });

describe("ProductCard", () => {
  it("links the product name to the canonical product page", () => {
    render(<ProductCard product={shirt} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Blue & Black Check Shirt" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Blue & Black Check Shirt" }),
    ).toHaveAttribute("href", "/produto/blue-black-check-shirt-83-men-fas-blu-083");
  });

  it("reads as name, price, original price, discount and rating, without duplicates", () => {
    const { container } = render(<ProductCard product={shirt} />);

    // The image is decorative and the "15% off" badge is visual only.
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(screen.getByText("15% off")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Avaliação 3,6 de 5")).toHaveClass("sr-only");
    expect(container.textContent).toContain("Preço original:");
    expect(container.textContent).toContain("15% de desconto");
  });

  it("shows sold-out products as such, without the discount badge", () => {
    render(
      <ProductCard product={makeProduct({ availability: "out-of-stock", stock: 0 })} />,
    );

    expect(screen.getByText(/Esgotado/)).toBeInTheDocument();
    expect(screen.queryByText("15% off")).not.toBeInTheDocument();
  });

  it("says a product has no ratings instead of showing ★ 0,0", () => {
    render(<ProductCard product={makeProduct({ rating: 0 })} />);

    expect(screen.getByText("Sem avaliações")).toBeInTheDocument();
    expect(screen.queryByText(/0,0/)).not.toBeInTheDocument();
  });

  it("clamps small-card titles at two lines and keeps the full name in a tooltip", () => {
    const title =
      "Women's Water-Resistant Stainless Steel Chronograph Watch with Leather Strap";
    render(<ProductCard product={makeProduct({ title })} />);

    const heading = screen.getByRole("heading", { level: 2, name: title });
    expect(heading).toHaveAttribute("title", title);
    // The clamp hides overflow, so it sits inside the link: on the heading it
    // would cut the link's focus ring.
    expect(heading).not.toHaveClass("line-clamp-2");
    expect(within(heading).getByText(title)).toHaveClass("line-clamp-2", "wrap-anywhere");
  });

  it("uses a larger title for the lead tile", () => {
    render(<ProductCard product={shirt} lead />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("text-2xl");
  });

  it("fetches only the preloaded lead photo first (the storefront LCP)", () => {
    const { container, rerender } = render(<ProductCard product={shirt} lead preload />);
    expect(container.querySelector("img")).toHaveAttribute("fetchpriority", "high");

    rerender(<ProductCard product={shirt} preload />);
    expect(container.querySelector("img")).not.toHaveAttribute("fetchpriority");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(
      <ul>
        <li>
          <ProductCard product={shirt} lead preload />
        </li>
      </ul>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("ProductPrice", () => {
  const normalize = (value: string | null) => value?.replace(/\s/g, " ");

  it("shows the sale price, the struck original price and the discount", () => {
    const { container } = render(<ProductPrice product={shirt} />);

    expect(normalize(container.querySelector("s")?.textContent ?? null)).toBe(
      "US$ 35,43",
    );
    expect(normalize(container.textContent)).toBe(
      "US$ 29,99Preço original: US$ 35,43, 15% de desconto",
    );
  });

  it("shows only the price without a discount", () => {
    const { container } = render(
      <ProductPrice
        product={{ price: 29.99, originalPrice: null, discountPercent: 0 }}
      />,
    );

    expect(container.querySelector("s")).toBeNull();
    expect(normalize(container.textContent)).toBe("US$ 29,99");
  });
});
