import { describe, expect, it } from "vitest";
import type { BalanceRecord, Machine } from "../types/domain";
import { buildDataSummary } from "./summary";

const machines: Machine[] = [
  { id: "m1", name: "北斗の拳", buttons: [] },
  { id: "m2", name: "ジャグラー", buttons: [] },
];

describe("buildDataSummary", () => {
  it("returns empty-safe defaults for no records", () => {
    const summary = buildDataSummary(machines, []);
    expect(summary.total).toBe(0);
    expect(summary.recordCount).toBe(0);
    expect(summary.dateRange).toBeNull();
    expect(summary.byMachine).toEqual([]);
    expect(summary.recentDailyTotals).toEqual([]);
  });

  it("aggregates totals per machine and overall", () => {
    const records: BalanceRecord[] = [
      { id: "r1", date: "2026-08-01", machineId: "m1", diff: 1000 },
      { id: "r2", date: "2026-08-02", machineId: "m1", diff: -500 },
      { id: "r3", date: "2026-08-02", machineId: "m2", diff: 2000 },
    ];
    const summary = buildDataSummary(machines, records);

    expect(summary.total).toBe(2500);
    expect(summary.recordCount).toBe(3);
    expect(summary.dateRange).toEqual({ first: "2026-08-01", last: "2026-08-02" });
    expect(summary.byMachine).toEqual([
      { name: "ジャグラー", total: 2000, count: 1 },
      { name: "北斗の拳", total: 500, count: 2 },
    ]);
    expect(summary.recentDailyTotals).toEqual([
      { date: "2026-08-01", diff: 1000 },
      { date: "2026-08-02", diff: 1500 },
    ]);
  });

  it("labels records referencing a deleted or missing machine", () => {
    const records: BalanceRecord[] = [
      { id: "r1", date: "2026-08-01", machineId: "missing", diff: 100 },
      { id: "r2", date: "2026-08-01", diff: 200 },
    ];
    const summary = buildDataSummary(machines, records);

    expect(summary.byMachine).toEqual(
      expect.arrayContaining([
        { name: "(削除済み機種)", total: 100, count: 1 },
        { name: "(機種未設定)", total: 200, count: 1 },
      ]),
    );
  });
});
