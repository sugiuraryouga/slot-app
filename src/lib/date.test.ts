import { describe, expect, it } from "vitest";
import { localDateString } from "./date";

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
