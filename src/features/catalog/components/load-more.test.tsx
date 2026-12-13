import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { consumeFocusIntent } from "@/components/layout/focus-intent";

import { LoadMore } from "./load-more";

describe("LoadMore", () => {
  it("links to the next page and asks for focus on the first new product", async () => {
    const user = userEvent.setup();
    render(<LoadMore href="/?pagina=2" nextIndex={21} />);
    const link = screen.getByRole("link", { name: "Ver mais produtos" });
    link.addEventListener("click", (event) => event.preventDefault());

    expect(link).toHaveAttribute("href", "/?pagina=2");
    await user.click(link);

    expect(consumeFocusIntent()).toEqual({ selector: '[data-product-index="21"] h2 a' });
  });

  it.each(["Meta", "Control", "Shift", "Alt"])(
    "asks for no focus when %s-click opens it elsewhere",
    async (key) => {
      const user = userEvent.setup();
      render(<LoadMore href="/?pagina=2" nextIndex={21} />);
      const link = screen.getByRole("link", { name: "Ver mais produtos" });
      link.addEventListener("click", (event) => event.preventDefault());

      await user.keyboard(`{${key}>}`);
      await user.click(link);
      await user.keyboard(`{/${key}}`);

      expect(consumeFocusIntent()).toBeUndefined();
    },
  );
});
