import { describe, expect, it } from "vitest";
import { buildMonthTrend } from "./monthTrend";

describe("buildMonthTrend", () => {
  it("accumulates the month's daily totals in date order", () => {
    const trend = buildMonthTrend(2026, 11, {
      "2026-11-24": 9000,
      "2026-11-03": 4000,
      "2026-11-15": 5000,
      "2026-11-08": -12000,
    });

    expect(trend.points).toEqual([
      { day: 3, diff: 4000, total: 4000 },
      { day: 8, diff: -12000, total: -8000 },
      { day: 15, diff: 5000, total: -3000 },
      { day: 24, diff: 9000, total: 6000 },
    ]);
    expect(trend.final).toBe(6000);
    expect(trend.lowest).toEqual({ day: 8, diff: -12000, total: -8000 });
  });

  it("ignores other months", () => {
    const trend = buildMonthTrend(2026, 12, {
      "2026-11-30": 50000,
      "2026-12-02": -6000,
      "2027-01-01": 1000,
    });

    expect(trend.points).toEqual([{ day: 2, diff: -6000, total: -6000 }]);
    expect(trend.final).toBe(-6000);
  });

  it("returns no points for a month without records", () => {
    const trend = buildMonthTrend(2026, 10, { "2026-11-01": 1000 });

    expect(trend.points).toEqual([]);
    expect(trend.final).toBe(0);
    expect(trend.lowest).toBeNull();
  });
});
