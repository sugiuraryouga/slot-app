import { describe, expect, it } from "vitest";
import {
  buildMonthCells,
  daysInMonth,
  firstWeekdayOfMonth,
  localDateString,
  monthsAgoDateString,
  shiftMonth,
} from "./date";

describe("localDateString", () => {
  it("formats a date as local YYYY-MM-DD", () => {
    const d = new Date(2026, 0, 5); // 2026-01-05 local
    expect(localDateString(d)).toBe("2026-01-05");
  });

  it("pads single-digit month/day", () => {
    const d = new Date(2026, 8, 3); // 2026-09-03 local
    expect(localDateString(d)).toBe("2026-09-03");
  });

  it("uses local time, not UTC, avoiding a day shift near midnight", () => {
    // 23:30 local on 2026-01-05. If this were computed via toISOString()
    // with a negative UTC offset (local time behind UTC), the date would
    // shift forward to 2026-01-06. localDateString must not do that.
    const d = new Date(2026, 0, 5, 23, 30);
    expect(localDateString(d)).toBe("2026-01-05");
  });
});

describe("monthsAgoDateString", () => {
  it("subtracts whole months from the given date", () => {
    const d = new Date(2026, 6, 17); // 2026-07-17 local
    expect(monthsAgoDateString(1, d)).toBe("2026-06-17");
  });

  it("rolls back across a year boundary", () => {
    const d = new Date(2026, 0, 15); // 2026-01-15 local
    expect(monthsAgoDateString(1, d)).toBe("2025-12-15");
  });
});

describe("daysInMonth", () => {
  it("returns 31 for January", () => {
    expect(daysInMonth(2026, 1)).toBe(31);
  });

  it("returns 28 for a non-leap February", () => {
    expect(daysInMonth(2026, 2)).toBe(28);
  });

  it("returns 29 for a leap February", () => {
    expect(daysInMonth(2024, 2)).toBe(29);
  });
});

describe("firstWeekdayOfMonth", () => {
  it("returns the JS day-of-week (0=Sun) of the 1st", () => {
    // 2026-07-01 is a Wednesday
    expect(firstWeekdayOfMonth(2026, 7)).toBe(3);
  });
});

describe("shiftMonth", () => {
  it("moves forward within the same year", () => {
    expect(shiftMonth(2026, 7, 1)).toEqual({ year: 2026, month: 8 });
  });

  it("moves backward within the same year", () => {
    expect(shiftMonth(2026, 7, -1)).toEqual({ year: 2026, month: 6 });
  });

  it("rolls over into the next year from December", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
  });

  it("rolls back into the previous year from January", () => {
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
  });
});

describe("buildMonthCells", () => {
  it("pads the front with out-of-month dates up to the first weekday, then lists each day", () => {
    const cells = buildMonthCells(2026, 7); // starts on Wednesday (offset 3)
    expect(cells.slice(0, 3).every((c) => !c.inMonth)).toBe(true);
    expect(cells[3]).toEqual({ date: "2026-07-01", inMonth: true });
    expect(cells[cells.length - 1]).toEqual({ date: "2026-07-31", inMonth: true });
    expect(cells).toHaveLength(3 + 31);
  });

  it("rolls padding dates back into the previous month/year", () => {
    const cells = buildMonthCells(2026, 1); // January 2026 starts on Thursday (offset 4)
    expect(cells[0]).toEqual({ date: "2025-12-28", inMonth: false });
  });
});
