import { beforeEach, describe, expect, it } from "vitest";
import machineList from "../data/machineList.json";
import type { BalanceRecord, Machine } from "../types/domain";
import {
  loadLastMachineId,
  loadMachines,
  loadRecords,
  saveLastMachineId,
  saveMachines,
  saveRecords,
} from "./storage";

const MACHINES_KEY = "slotcount.machines.v1";
const RECORDS_KEY = "slotcount.records.v1";
const LAST_MACHINE_KEY = "slotcount.lastMachineId.v1";

beforeEach(() => {
  localStorage.clear();
});

describe("loadMachines", () => {
  it("seeds the default machine list when the key is absent", () => {
    const machines = loadMachines();
    expect(machines).toHaveLength(machineList.length);
    expect(machines[0]).toMatchObject({ name: machineList[0], buttons: [] });
    expect(typeof machines[0].id).toBe("string");
  });

  it("seeds the default machine list when the stored JSON is invalid", () => {
    localStorage.setItem(MACHINES_KEY, "{not valid json");
    expect(loadMachines()).toHaveLength(machineList.length);
  });

  it("seeds the default machine list when the stored array is empty", () => {
    localStorage.setItem(MACHINES_KEY, "[]");
    expect(loadMachines()).toHaveLength(machineList.length);
  });

  it("round-trips a saved machines array exactly", () => {
    const machines: Machine[] = [
      { id: "m1", name: "ジャグラー", buttons: [{ id: "b1", name: "強チェリー" }] },
    ];
    saveMachines(machines);
    expect(loadMachines()).toEqual(machines);
  });

  it("parses a pre-existing app.js-format payload (backward compatibility)", () => {
    // Hand-written JSON shaped exactly like what the old vanilla-JS app would
    // have written to localStorage, to guard against silently breaking
    // existing users' data during the TS/React rewrite.
    const legacyPayload = JSON.stringify([
      {
        id: "abc123xyz",
        name: "マイジャグラーV",
        buttons: [
          { id: "btn1", name: "強チェリー" },
          { id: "btn2", name: "ブドウ" },
        ],
      },
    ]);
    localStorage.setItem(MACHINES_KEY, legacyPayload);
    const machines = loadMachines();
    expect(machines).toHaveLength(1);
    expect(machines[0].name).toBe("マイジャグラーV");
    expect(machines[0].buttons).toHaveLength(2);
  });
});

describe("loadRecords", () => {
  it("returns an empty array when the key is absent", () => {
    expect(loadRecords()).toEqual([]);
  });

  it("returns an empty array when the stored JSON is invalid", () => {
    localStorage.setItem(RECORDS_KEY, "not json");
    expect(loadRecords()).toEqual([]);
  });

  it("round-trips a saved records array exactly", () => {
    const records: BalanceRecord[] = [
      { id: "r1", date: "2026-07-17", investment: 1000, payout: 1500, diff: 500 },
    ];
    saveRecords(records);
    expect(loadRecords()).toEqual(records);
  });

  it("parses a pre-existing app.js-format payload (backward compatibility)", () => {
    const legacyPayload = JSON.stringify([
      { id: "rec1", date: "2026-01-01", investment: 20000, payout: 15000, diff: -5000 },
    ]);
    localStorage.setItem(RECORDS_KEY, legacyPayload);
    expect(loadRecords()).toEqual([
      { id: "rec1", date: "2026-01-01", investment: 20000, payout: 15000, diff: -5000 },
    ]);
  });

  it("round-trips a new-format record (machineId + diff, no investment/payout)", () => {
    const records: BalanceRecord[] = [
      { id: "r2", date: "2026-07-21", machineId: "m1", diff: -3000 },
    ];
    saveRecords(records);
    expect(loadRecords()).toEqual(records);
  });

  it("round-trips a record including playType", () => {
    const records: BalanceRecord[] = [
      { id: "r3", date: "2026-07-22", machineId: "m1", diff: 1200, playType: "hyena" },
    ];
    saveRecords(records);
    expect(loadRecords()).toEqual(records);
  });

  it("loads existing records that predate the playType field without error", () => {
    const legacyPayload = JSON.stringify([
      { id: "r4", date: "2026-07-23", machineId: "m1", diff: 800 },
    ]);
    localStorage.setItem(RECORDS_KEY, legacyPayload);
    const records = loadRecords();
    expect(records).toHaveLength(1);
    expect(records[0].playType).toBeUndefined();
  });
});

describe("last machine id", () => {
  it("returns null when absent", () => {
    expect(loadLastMachineId()).toBeNull();
  });

  it("reads back a raw (non-JSON-encoded) string", () => {
    saveLastMachineId("machine-42");
    expect(localStorage.getItem(LAST_MACHINE_KEY)).toBe("machine-42");
    expect(loadLastMachineId()).toBe("machine-42");
  });
});
