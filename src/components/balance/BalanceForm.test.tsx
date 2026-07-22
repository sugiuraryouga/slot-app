import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BalanceForm } from "./BalanceForm";

describe("BalanceForm", () => {
  it("updates the diff preview live as investment/payout are typed", async () => {
    const user = userEvent.setup();
    render(<BalanceForm onSubmit={vi.fn()} />);

    expect(screen.getByText("±0")).toBeInTheDocument();

    await user.type(screen.getByLabelText("投資額"), "1000");
    await user.type(screen.getByLabelText("回収額"), "1500");

    expect(screen.getByText("+500")).toBeInTheDocument();
  });

  it("submits the entered values and clears investment/payout but keeps the date", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<BalanceForm onSubmit={onSubmit} />);

    const dateInput = screen.getByLabelText("日付") as HTMLInputElement;
    const dateValue = dateInput.value;

    await user.type(screen.getByLabelText("投資額"), "1000");
    await user.type(screen.getByLabelText("回収額"), "1500");
    await user.click(screen.getByRole("button", { name: "記録を追加" }));

    expect(onSubmit).toHaveBeenCalledWith(dateValue, 1000, 1500);
    expect(screen.getByLabelText("投資額")).toHaveValue(null);
    expect(screen.getByLabelText("回収額")).toHaveValue(null);
    expect(dateInput.value).toBe(dateValue);
  });
});
