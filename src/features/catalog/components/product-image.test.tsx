import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductImage } from "./product-image";

describe("ProductImage", () => {
  it("swaps a broken image for a neutral placeholder", () => {
    const { container } = render(
      <div className="relative size-40">
        <ProductImage
          src="https://cdn.dummyjson.com/missing.webp"
          alt=""
          fill
          sizes="160px"
        />
      </div>,
    );

    fireEvent.error(container.querySelector("img")!);

    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
