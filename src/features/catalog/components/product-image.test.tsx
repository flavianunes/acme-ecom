import { fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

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

  describe("when the photo failed before hydration", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("shows the placeholder without waiting for an error event", () => {
      vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
      vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(0);
      vi.spyOn(HTMLImageElement.prototype, "currentSrc", "get").mockReturnValue(
        "https://cdn.dummyjson.com/missing.webp",
      );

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

      expect(container.querySelector("img")).toBeNull();
      expect(container.querySelector("svg")).toBeInTheDocument();
    });

    it("keeps a photo that loaded", () => {
      vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
      vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(1000);
      vi.spyOn(HTMLImageElement.prototype, "currentSrc", "get").mockReturnValue(
        "https://cdn.dummyjson.com/1.webp",
      );

      const { container } = render(
        <div className="relative size-40">
          <ProductImage
            src="https://cdn.dummyjson.com/1.webp"
            alt=""
            fill
            sizes="160px"
          />
        </div>,
      );

      expect(container.querySelector("img")).toBeInTheDocument();
    });
  });
});
