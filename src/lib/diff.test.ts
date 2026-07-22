import { describe, expect, it } from "vitest";
import { computeDiff } from "./diff";

describe("computeDiff", () => {
  it("subtracts investment from payout", () => {
    expect(computeDiff(1000, 1500)).toBe(500);
    expect(computeDiff(1500, 1000)).toBe(-500);
  });

  it("coerces numeric strings", () => {
    expect(computeDiff("1000", "1500")).toBe(500);
  });

  it("treats NaN/empty inputs as 0", () => {
    expect(computeDiff("", "")).toBe(0);
    expect(computeDiff("abc", 500)).toBe(500);
    expect(computeDiff(500, "abc")).toBe(-500);
  });
});
