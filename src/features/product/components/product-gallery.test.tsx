import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import { ProductGallery } from "./product-gallery";

const animateScrollLeft = vi.hoisted(() => vi.fn(() => () => {}));
vi.mock("@/lib/animate-scroll", () => ({
  animateScrollLeft,
  easingFromToken: () => (progress: number) => progress,
}));

const title = "Blue & Black Check Shirt";
const images = [1, 2, 3, 4].map(
  (n) =>
    `https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/${n}.webp`,
);

const thumb = (n: number) => screen.getByRole("button", { name: `Foto ${n} de 4` });

describe("ProductGallery", () => {
  it("describes every photo as content, in order", () => {
    render(<ProductGallery title={title} images={images} />);

    expect(
      screen.getByRole("img", { name: `${title}, foto 1 de 4` }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: `${title}, foto 4 de 4` }),
    ).toBeInTheDocument();
  });

  it("fetches the first photo first (the PDP LCP)", () => {
    render(<ProductGallery title={title} images={images} />);

    const photos = within(
      screen.getByRole("region", { name: "Fotos do produto" }),
    ).getAllByRole("img");
    expect(photos[0]).toHaveAttribute("fetchpriority", "high");
    for (const photo of photos.slice(1))
      expect(photo).not.toHaveAttribute("fetchpriority");
  });

  it("marks the clicked thumbnail as current and announces the photo", async () => {
    const user = userEvent.setup();
    render(<ProductGallery title={title} images={images} />);

    expect(thumb(1)).toHaveAttribute("aria-current", "true");
    await user.click(thumb(3));

    expect(thumb(3)).toHaveAttribute("aria-current", "true");
    expect(thumb(1)).not.toHaveAttribute("aria-current");
    expect(screen.getByText("Foto 3 de 4")).toHaveAttribute("aria-live", "polite");
  });

  it("moves between thumbnails with the arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    render(<ProductGallery title={title} images={images} />);

    await user.tab();
    await user.tab();
    expect(thumb(1)).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(thumb(2)).toHaveFocus();
    expect(thumb(2)).toHaveAttribute("aria-current", "true");

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(thumb(4)).toHaveFocus();

    await user.keyboard("{Home}");
    expect(thumb(1)).toHaveAttribute("aria-current", "true");
    await user.keyboard("{End}");
    expect(thumb(4)).toHaveAttribute("aria-current", "true");
  });

  it("has two tab stops: the scrollable photo track and the current thumbnail", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ProductGallery title={title} images={images} />
        <button type="button">Depois</button>
      </>,
    );

    await user.tab();
    expect(screen.getByRole("region", { name: "Fotos do produto" })).toHaveFocus();
    await user.tab();
    expect(thumb(1)).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Depois" })).toHaveFocus();
  });

  describe("motion", () => {
    const scrollTo = vi.fn();
    const original = Element.prototype.scrollTo;
    const originalMatchMedia = window.matchMedia;

    afterEach(() => {
      Element.prototype.scrollTo = original;
      window.matchMedia = originalMatchMedia;
      scrollTo.mockReset();
      animateScrollLeft.mockClear();
    });

    function setup(reducedMotion = false) {
      Element.prototype.scrollTo = scrollTo;
      window.matchMedia = vi.fn().mockReturnValue({ matches: reducedMotion });
      return userEvent.setup();
    }

    it("slides to the photo in 250ms on a thumbnail click", async () => {
      const user = setup();
      render(<ProductGallery title={title} images={images} />);

      await user.click(thumb(3));

      expect(animateScrollLeft).toHaveBeenCalledWith(
        screen.getByRole("region", { name: "Fotos do produto" }),
        expect.any(Number),
        expect.objectContaining({ duration: 250 }),
      );
      expect(scrollTo).not.toHaveBeenCalled();
    });

    it("jumps instantly when the change comes from the keyboard", async () => {
      const user = setup();
      render(<ProductGallery title={title} images={images} />);

      await user.tab();
      await user.tab();
      await user.keyboard("{ArrowRight}");

      expect(scrollTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ behavior: "instant" }),
      );
      expect(animateScrollLeft).not.toHaveBeenCalled();
    });

    it("jumps instantly with reduced motion", async () => {
      const user = setup(true);
      render(<ProductGallery title={title} images={images} />);

      await user.click(thumb(2));

      expect(scrollTo).toHaveBeenLastCalledWith(
        expect.objectContaining({ behavior: "instant" }),
      );
      expect(animateScrollLeft).not.toHaveBeenCalled();
    });
  });

  it("hides the thumbnails and the counter with a single photo", () => {
    render(<ProductGallery title={title} images={images.slice(0, 1)} />);

    expect(screen.getByRole("img", { name: title })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText(/Foto 1 de/)).not.toBeInTheDocument();
    // Nothing to scroll, so the track stays out of the tab order.
    expect(screen.getByRole("region", { name: "Fotos do produto" })).not.toHaveAttribute(
      "tabindex",
    );
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<ProductGallery title={title} images={images} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
