import { render, screen, within } from "@testing-library/react";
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

    expect(
      within(screen.getByRole("button", { name: /^21/ })).getByText("1,500"),
    ).toBeInTheDocument();
  });

  it("shows the month total next to the title, counting only that month's days", () => {
    render(
      <BalanceCalendar
        year={2026}
        month={7}
        dailyTotals={{ "2026-07-01": 30000, "2026-07-15": -50000, "2026-08-01": 99999 }}
        onSelectDate={vi.fn()}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
      />,
    );

    const monthTotal = screen.getByLabelText("月間収支");
    expect(monthTotal).toHaveTextContent("20,000");
    expect(monthTotal).toHaveClass("negative");
  });

  it("hides the month total when the month has no records", () => {
    render(
      <BalanceCalendar
        year={2026}
        month={7}
        dailyTotals={{ "2026-08-01": 1000 }}
        onSelectDate={vi.fn()}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
      />,
    );

    expect(screen.queryByLabelText("月間収支")).not.toBeInTheDocument();
  });

  it("shows a losing day without a sign, distinguished only by color class", () => {
    render(
      <BalanceCalendar
        year={2026}
        month={7}
        dailyTotals={{ "2026-07-21": -1000 }}
        onSelectDate={vi.fn()}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
      />,
    );

    expect(within(screen.getByRole("button", { name: /^21/ })).getByText("1,000")).toHaveClass(
      "negative",
    );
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
