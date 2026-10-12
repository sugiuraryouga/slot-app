import { describe, expect, it } from "vitest";
import type { BalanceRecord } from "../types/domain";
import { filterRecordsByPeriod } from "./recordFilter";

const today = new Date(2026, 6, 17); // 2026-07-17 local

const records: BalanceRecord[] = [
  { id: "r1", date: "2026-07-17", machineId: "m1", diff: 100 },
  { id: "r2", date: "2026-06-17", machineId: "m1", diff: 200 },
  { id: "r3", date: "2026-06-16", machineId: "m1", diff: 300 },
  { id: "r4", date: "2026-01-01", machineId: "m1", diff: 400 },
  { id: "r5", date: "2025-12-31", machineId: "m1", diff: 500 },
];

describe("filterRecordsByPeriod", () => {
  it("returns all records unfiltered for 'all'", () => {
    expect(filterRecordsByPeriod(records, "all", today)).toEqual(records);
  });

  it("keeps only records from the current calendar year for 'year'", () => {
    const result = filterRecordsByPeriod(records, "year", today);
    expect(result.map((r) => r.id)).toEqual(["r1", "r2", "r3", "r4"]);
  });

  it("keeps records from exactly one month ago onward for 'month'", () => {
    const result = filterRecordsByPeriod(records, "month", today);
    expect(result.map((r) => r.id)).toEqual(["r1", "r2"]);
  });

  it("excludes a record from just before the one-month cutoff", () => {
    const result = filterRecordsByPeriod(records, "month", today);
    expect(result.some((r) => r.id === "r3")).toBe(false);
  });
});
