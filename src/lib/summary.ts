import type { BalanceRecord, Machine } from "../types/domain";

export type DataSummary = {
  total: number;
  recordCount: number;
  dateRange: { first: string; last: string } | null;
  byMachine: { name: string; total: number; count: number }[];
  recentDailyTotals: { date: string; diff: number }[];
};

const RECENT_DAYS = 30;

function machineName(machines: Machine[], machineId: string | undefined): string {
  if (!machineId) return "(機種未設定)";
  return machines.find((m) => m.id === machineId)?.name ?? "(削除済み機種)";
}

export function buildDataSummary(machines: Machine[], records: BalanceRecord[]): DataSummary {
  const total = records.reduce((sum, r) => sum + r.diff, 0);

  const dates = records.map((r) => r.date).sort();
  const dateRange =
    dates.length > 0 ? { first: dates[0], last: dates[dates.length - 1] } : null;

  const byMachineMap = new Map<string, { total: number; count: number }>();
  for (const r of records) {
    const name = machineName(machines, r.machineId);
    const entry = byMachineMap.get(name) ?? { total: 0, count: 0 };
    entry.total += r.diff;
    entry.count += 1;
    byMachineMap.set(name, entry);
  }
  const byMachine = Array.from(byMachineMap.entries())
    .map(([name, v]) => ({ name, total: v.total, count: v.count }))
    .sort((a, b) => b.total - a.total);

  const dailyTotalsMap = new Map<string, number>();
  for (const r of records) {
    dailyTotalsMap.set(r.date, (dailyTotalsMap.get(r.date) ?? 0) + r.diff);
  }
  const recentDailyTotals = Array.from(dailyTotalsMap.entries())
    .map(([date, diff]) => ({ date, diff }))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, RECENT_DAYS)
    .reverse();

  return { total, recordCount: records.length, dateRange, byMachine, recentDailyTotals };
}
