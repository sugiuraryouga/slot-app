import { describe, expect, it } from "vitest";
import { buildExportPayload } from "./exportData";
import type { BalanceRecord, Machine } from "../types/domain";

describe("buildExportPayload", () => {
  it("includes machines and records verbatim plus an ISO exportedAt timestamp", () => {
    const machines: Machine[] = [{ id: "m1", name: "ジャグラー", buttons: [] }];
    const records: BalanceRecord[] = [{ id: "r1", date: "2026-07-21", machineId: "m1", diff: 500 }];

    const payload = JSON.parse(buildExportPayload(machines, records));

    expect(payload.machines).toEqual(machines);
    expect(payload.records).toEqual(records);
    expect(() => new Date(payload.exportedAt).toISOString()).not.toThrow();
    expect(new Date(payload.exportedAt).toISOString()).toBe(payload.exportedAt);
  });
});
