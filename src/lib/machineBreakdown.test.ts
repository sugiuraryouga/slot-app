import { describe, expect, it } from "vitest";
import type { BalanceRecord, Machine } from "../types/domain";
import { buildMachineBreakdown } from "./machineBreakdown";

const machines: Machine[] = [
  { id: "m1", name: "北斗の拳", buttons: [] },
  { id: "m2", name: "ジャグラー", buttons: [] },
];

describe("buildMachineBreakdown", () => {
  it("returns an empty array for no records", () => {
    expect(buildMachineBreakdown(machines, [])).toEqual([]);
  });

  it("aggregates totals, counts, and playType breakdown per machine", () => {
    const records: BalanceRecord[] = [
      { id: "r1", date: "2026-08-01", machineId: "m1", diff: 1000, playType: "hyena" },
      { id: "r2", date: "2026-08-02", machineId: "m1", diff: -500, playType: "settei" },
      { id: "r3", date: "2026-08-02", machineId: "m2", diff: 2000, playType: "hyena" },
    ];
    const breakdown = buildMachineBreakdown(machines, records);

    expect(breakdown).toEqual([
      {
        machineId: "m2",
        name: "ジャグラー",
        total: 2000,
        count: 1,
        hyenaTotal: 2000,
        setteiTotal: 0,
      },
      {
        machineId: "m1",
        name: "北斗の拳",
        total: 500,
        count: 2,
        hyenaTotal: 1000,
        setteiTotal: -500,
      },
    ]);
  });

  it("keeps deleted and unset machines in separate rows with unclassified playType", () => {
    const records: BalanceRecord[] = [
      { id: "r1", date: "2026-08-01", machineId: "missing", diff: 100 },
      { id: "r2", date: "2026-08-01", diff: 200 },
    ];
    const breakdown = buildMachineBreakdown(machines, records);

    expect(breakdown).toEqual(
      expect.arrayContaining([
        {
          machineId: "missing",
          name: "(削除済み機種)",
          total: 100,
          count: 1,
          hyenaTotal: 0,
          setteiTotal: 0,
        },
        {
          machineId: null,
          name: "(機種未設定)",
          total: 200,
          count: 1,
          hyenaTotal: 0,
          setteiTotal: 0,
        },
      ]),
    );
  });

  it("sorts rows by total descending", () => {
    const records: BalanceRecord[] = [
      { id: "r1", date: "2026-08-01", machineId: "m1", diff: 100, playType: "hyena" },
      { id: "r2", date: "2026-08-01", machineId: "m2", diff: 9000, playType: "settei" },
    ];
    const breakdown = buildMachineBreakdown(machines, records);
    expect(breakdown.map((r) => r.machineId)).toEqual(["m2", "m1"]);
  });
});
