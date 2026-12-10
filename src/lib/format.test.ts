import { describe, expect, it } from "vitest";
import { formatAmount, formatDiff, formatHours } from "./format";

describe("formatHours", () => {
  it("formats hours rounded to two decimal places so 15-minute steps show exactly", () => {
    expect(formatHours(3.5)).toBe("3.5");
    expect(formatHours(2)).toBe("2");
    expect(formatHours(452.75)).toBe("452.75");
    expect(formatHours(1.256)).toBe("1.26");
  });
});

describe("formatAmount", () => {
  it("formats numbers without a sign", () => {
    expect(formatAmount(1234)).toBe("1,234");
    expect(formatAmount(-1234)).toBe("1,234");
    expect(formatAmount(0)).toBe("0");
  });
});

describe("formatDiff", () => {
  it("formats zero as ±0", () => {
    expect(formatDiff(0)).toBe("±0");
  });

  it("formats positive numbers with a plus sign and thousands separator", () => {
    expect(formatDiff(1234)).toBe("+1,234");
  });

  it("formats negative numbers with the native minus sign and thousands separator", () => {
    expect(formatDiff(-1234)).toBe("-1,234");
  });
});
