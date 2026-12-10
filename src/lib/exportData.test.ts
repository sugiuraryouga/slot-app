import { describe, expect, it } from "vitest";
import type { BalanceRecord, Machine } from "../types/domain";
import { buildExportPayload } from "./exportData";

describe("buildExportPayload", () => {
  it("includes all data verbatim plus an ISO exportedAt timestamp", () => {
    const machines: Machine[] = [{ id: "m1", name: "ジャグラー", buttons: [] }];
    const records: BalanceRecord[] = [{ id: "r1", date: "2026-07-21", machineId: "m1", diff: 500 }];
    const dailyHours = { "2026-07-21": 3.5 };
    const baseline = { hours: 452.5, diff: 10000 };

    const payload = JSON.parse(buildExportPayload(machines, records, dailyHours, baseline, 1.5));

    expect(payload.machines).toEqual(machines);
    expect(payload.records).toEqual(records);
    expect(payload.dailyHours).toEqual(dailyHours);
    expect(payload.baseline).toEqual(baseline);
    expect(payload.addedHours).toBe(1.5);
    expect(new Date(payload.exportedAt).toISOString()).toBe(payload.exportedAt);
  });
});
