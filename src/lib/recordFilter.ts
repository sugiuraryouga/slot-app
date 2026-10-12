import type { BalanceRecord } from "../types/domain";
import { monthsAgoDateString } from "./date";

export type PeriodFilter = "month" | "year" | "all";

export function filterRecordsByPeriod(
  records: BalanceRecord[],
  period: PeriodFilter,
  today: Date = new Date(),
): BalanceRecord[] {
  if (period === "all") return records;
  if (period === "year") {
    const year = String(today.getFullYear());
    return records.filter((r) => r.date.slice(0, 4) === year);
  }
  const cutoff = monthsAgoDateString(1, today);
  return records.filter((r) => r.date >= cutoff);
}
