import { describe, expect, it } from "vitest";
import { formatDiff } from "./format";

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
