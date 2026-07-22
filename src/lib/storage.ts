import machineList from "../data/machineList.json";
import type { BalanceRecord, Machine } from "../types/domain";
import { uid } from "./id";

const MACHINES_KEY = "slotcount.machines.v1";
const RECORDS_KEY = "slotcount.records.v1";
const LAST_MACHINE_KEY = "slotcount.lastMachineId.v1";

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

export function loadLastMachineId(): string | null {
  return localStorage.getItem(LAST_MACHINE_KEY);
}

export function saveLastMachineId(id: string): void {
  localStorage.setItem(LAST_MACHINE_KEY, id);
}
