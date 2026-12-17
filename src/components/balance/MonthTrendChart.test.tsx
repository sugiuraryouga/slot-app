import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MonthTrendChart } from "./MonthTrendChart";

const NOVEMBER = {
  "2026-11-03": 4000,
  "2026-11-08": -12000,
  "2026-11-15": 5000,
  "2026-11-24": 9000,
};

describe("MonthTrendChart", () => {
  it("shows the month total up to the last recorded day and the lowest day", () => {
    render(<MonthTrendChart year={2026} month={11} dailyTotals={NOVEMBER} />);

    expect(screen.getByLabelText("最終記録日までの月計")).toHaveTextContent("+6,000");
    expect(screen.getByText(/最も下がった日 8日/)).toHaveTextContent("-8,000");
    expect(screen.getByRole("img", { name: "11月の累計推移" })).toBeInTheDocument();
  });

  it("omits the lowest-day note when the month never went below zero", () => {
    render(<MonthTrendChart year={2026} month={11} dailyTotals={{ "2026-11-03": 4000 }} />);

    expect(screen.queryByText(/最も下がった日/)).not.toBeInTheDocument();
  });

  it("renders nothing for a month without records", () => {
    const { container } = render(<MonthTrendChart year={2026} month={10} dailyTotals={NOVEMBER} />);

    expect(container).toBeEmptyDOMElement();
  });
});
