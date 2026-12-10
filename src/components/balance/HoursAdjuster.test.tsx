import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HoursAdjuster } from "./HoursAdjuster";

describe("HoursAdjuster", () => {
  it("shows the total hours", () => {
    render(<HoursAdjuster totalHours={452.5} onAdjust={vi.fn()} />);
    expect(screen.getByText("452.5")).toBeInTheDocument();
  });

  it("adjusts by 30 minutes by default", async () => {
    const user = userEvent.setup();
    const onAdjust = vi.fn();
    render(<HoursAdjuster totalHours={10} onAdjust={onAdjust} />);

    await user.click(screen.getByRole("button", { name: "稼働を増やす" }));
    await user.click(screen.getByRole("button", { name: "稼働を減らす" }));

    expect(onAdjust).toHaveBeenNthCalledWith(1, 0.5);
    expect(onAdjust).toHaveBeenNthCalledWith(2, -0.5);
  });

  it("switches the step to 15 minutes or 1 hour", async () => {
    const user = userEvent.setup();
    const onAdjust = vi.fn();
    render(<HoursAdjuster totalHours={10} onAdjust={onAdjust} />);

    await user.click(screen.getByRole("button", { name: "15分" }));
    await user.click(screen.getByRole("button", { name: "稼働を増やす" }));
    await user.click(screen.getByRole("button", { name: "1時間" }));
    await user.click(screen.getByRole("button", { name: "稼働を減らす" }));

    expect(onAdjust).toHaveBeenNthCalledWith(1, 0.25);
    expect(onAdjust).toHaveBeenNthCalledWith(2, -1);
    expect(screen.getByRole("button", { name: "1時間" })).toHaveAttribute("aria-pressed", "true");
  });

  it("disables the minus button at zero hours", () => {
    render(<HoursAdjuster totalHours={0} onAdjust={vi.fn()} />);
    expect(screen.getByRole("button", { name: "稼働を減らす" })).toBeDisabled();
  });
});
