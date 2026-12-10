import machineList from "../data/machineList.json";
import type { BalanceBaseline, BalanceRecord, DailyHours, Machine } from "../types/domain";
import { uid } from "./id";

const MACHINES_KEY = "slotcount.machines.v1";
const RECORDS_KEY = "slotcount.records.v1";
const LAST_MACHINE_KEY = "slotcount.lastMachineId.v1";
const DAILY_HOURS_KEY = "slotcount.dailyHours.v1";
const BASELINE_KEY = "slotcount.baseline.v1";
const ADDED_HOURS_KEY = "slotcount.addedHours.v1";

export const DEFAULT_BASELINE: BalanceBaseline = { hours: 452.5, diff: 0 };

export function defaultMachines(): Machine[] {
  return machineList.map((name) => ({ id: uid(), name, buttons: [] }));
}

export function loadMachines(): Machine[] {
  try {
    const raw = localStorage.getItem(MACHINES_KEY);
    if (!raw) throw new Error("empty");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as Machine[];
    throw new Error("invalid");
  } catch {
    return defaultMachines();
  }
}

export function saveMachines(machines: Machine[]): void {
  localStorage.setItem(MACHINES_KEY, JSON.stringify(machines));
}

export function loadRecords(): BalanceRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) throw new Error("empty");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as BalanceRecord[];
    throw new Error("invalid");
  } catch {
    return [];
  }
}

export function saveRecords(records: BalanceRecord[]): void {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

export function loadDailyHours(): DailyHours {
  try {
    const raw = localStorage.getItem(DAILY_HOURS_KEY);
    if (!raw) throw new Error("empty");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as DailyHours;
    throw new Error("invalid");
  } catch {
    return {};
  }
}

export function saveDailyHours(dailyHours: DailyHours): void {
  localStorage.setItem(DAILY_HOURS_KEY, JSON.stringify(dailyHours));
}

export function loadBaseline(): BalanceBaseline {
  try {
    const raw = localStorage.getItem(BASELINE_KEY);
    if (!raw) throw new Error("empty");
    const parsed = JSON.parse(raw);
    if (typeof parsed?.hours === "number" && typeof parsed?.diff === "number") {
      return { hours: parsed.hours, diff: parsed.diff };
    }
    throw new Error("invalid");
  } catch {
    return { ...DEFAULT_BASELINE };
  }
}

export function saveBaseline(baseline: BalanceBaseline): void {
  localStorage.setItem(BASELINE_KEY, JSON.stringify(baseline));
}

// 収支タブのカレンダー下の＋/−ボタンで増減した稼働時間の合計(時間単位)
export function loadAddedHours(): number {
  try {
    const raw = localStorage.getItem(ADDED_HOURS_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveAddedHours(hours: number): void {
  localStorage.setItem(ADDED_HOURS_KEY, JSON.stringify(hours));
}

export function loadLastMachineId(): string | null {
  return localStorage.getItem(LAST_MACHINE_KEY);
}

export function saveLastMachineId(id: string): void {
  localStorage.setItem(LAST_MACHINE_KEY, id);
}
