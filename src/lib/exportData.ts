import type { BalanceBaseline, BalanceRecord, DailyHours, Machine } from "../types/domain";

export function buildExportPayload(
  machines: Machine[],
  records: BalanceRecord[],
  dailyHours: DailyHours,
  baseline: BalanceBaseline,
  addedHours: number,
): string {
  return JSON.stringify(
    { exportedAt: new Date().toISOString(), machines, records, dailyHours, baseline, addedHours },
    null,
    2,
  );
}
