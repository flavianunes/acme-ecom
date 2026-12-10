import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";

import { ProductGallery } from "./product-gallery";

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

  it("is a single tab stop: only the current thumbnail is in the tab order", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ProductGallery title={title} images={images} />
        <button type="button">Depois</button>
      </>,
    );

    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Depois" })).toHaveFocus();
  });

  it("hides the thumbnails and the counter with a single photo", () => {
    render(<ProductGallery title={title} images={images.slice(0, 1)} />);

    expect(screen.getByRole("img", { name: title })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText(/Foto 1 de/)).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<ProductGallery title={title} images={images} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
