import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import { QuantityStepper } from "./quantity-stepper";

const title = "Blue & Black Check Shirt";

function renderStepper(props: Partial<Parameters<typeof QuantityStepper>[0]> = {}) {
  const onChange = vi.fn();
  render(
    <QuantityStepper
      title={title}
      quantity={2}
      stock={5}
      onChange={onChange}
      {...props}
    />,
  );
  return {
    onChange,
    decrease: screen.getByRole("button", { name: `Diminuir quantidade de ${title}` }),
    increase: screen.getByRole("button", { name: `Aumentar quantidade de ${title}` }),
  };
}

describe("QuantityStepper", () => {
  it("shows the quantity in a named group and asks for one more or one less", async () => {
    const user = userEvent.setup();
    const { onChange, decrease, increase } = renderStepper();

    expect(
      screen.getByRole("group", { name: `Quantidade de ${title}` }),
    ).toHaveTextContent("2");
    await user.click(increase);
    await user.click(decrease);

    expect(onChange.mock.calls).toEqual([[3], [1]]);
  });

  it("stops at 1, keeping the focus on the minus button", async () => {
    const user = userEvent.setup();
    const { onChange, decrease } = renderStepper({ quantity: 1 });

    expect(decrease).toHaveAttribute("aria-disabled", "true");
    expect(decrease).toBeEnabled();
    decrease.focus();
    await user.click(decrease);

    expect(onChange).not.toHaveBeenCalled();
    expect(decrease).toHaveFocus();
  });

  it("stops at the stock and says it is the most available", async () => {
    const user = userEvent.setup();
    const { onChange, increase } = renderStepper({ quantity: 5 });

    expect(increase).toHaveAttribute("aria-disabled", "true");
    expect(increase).toHaveAccessibleDescription("Máximo disponível: 5");
    await user.click(increase);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("has no description on + below the stock", () => {
    const { increase } = renderStepper({ quantity: 2 });

    expect(increase).not.toHaveAttribute("aria-describedby");
  });

  it("works with the keyboard", async () => {
    const user = userEvent.setup();
    const { onChange, increase } = renderStepper();

    increase.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");

    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("is disabled, showing zero, when the product cannot be bought", () => {
    const { decrease, increase } = renderStepper({ disabled: true });

    expect(decrease).toBeDisabled();
    expect(increase).toBeDisabled();
    expect(
      screen.getByRole("group", { name: `Quantidade de ${title}` }),
    ).toHaveTextContent("0");
    expect(screen.queryByText(/Máximo disponível/)).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(
      <QuantityStepper title={title} quantity={5} stock={5} onChange={() => {}} />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
