import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BalanceCalendar } from "./BalanceCalendar";

describe("BalanceCalendar", () => {
  it("shows the year/month title and all days of the month", () => {
    render(
      <BalanceCalendar
        year={2026}
        month={7}
        dailyTotals={{}}
        onSelectDate={vi.fn()}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
      />,
    );

    expect(screen.getByText("2026年7月")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "31" })).toBeInTheDocument();
  });

  it("shows the daily total for a date that has records", () => {
    render(
      <BalanceCalendar
        year={2026}
        month={7}
        dailyTotals={{ "2026-07-21": 1500 }}
        onSelectDate={vi.fn()}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
      />,
    );

    expect(screen.getByText("+1,500")).toBeInTheDocument();
  });

  it("calls onSelectDate with the clicked date", async () => {
    const user = userEvent.setup();
    const onSelectDate = vi.fn();
    render(
      <BalanceCalendar
        year={2026}
        month={7}
        dailyTotals={{}}
        onSelectDate={onSelectDate}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "21" }));

    expect(onSelectDate).toHaveBeenCalledWith("2026-07-21");
  });

  it("calls onPrevMonth/onNextMonth from the nav buttons", async () => {
    const user = userEvent.setup();
    const onPrevMonth = vi.fn();
    const onNextMonth = vi.fn();
    render(
      <BalanceCalendar
        year={2026}
        month={7}
        dailyTotals={{}}
        onSelectDate={vi.fn()}
        onPrevMonth={onPrevMonth}
        onNextMonth={onNextMonth}
      />,
    );

    await user.click(screen.getByRole("button", { name: "前の月" }));
    await user.click(screen.getByRole("button", { name: "次の月" }));

    expect(onPrevMonth).toHaveBeenCalled();
    expect(onNextMonth).toHaveBeenCalled();
  });
});
