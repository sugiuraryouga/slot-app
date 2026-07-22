import type { BalanceRecord, Machine } from "../types/domain";

export function buildExportPayload(machines: Machine[], records: BalanceRecord[]): string {
  return JSON.stringify({ exportedAt: new Date().toISOString(), machines, records }, null, 2);
}
