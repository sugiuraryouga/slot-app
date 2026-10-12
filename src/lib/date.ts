export function localDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function monthsAgoDateString(months: number, from: Date = new Date()): string {
  const d = new Date(from);
  d.setMonth(d.getMonth() - months);
  return localDateString(d);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function firstWeekdayOfMonth(year: number, month: number): number {
  return new Date(year, month - 1, 1).getDay();
}

export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  return { year: Math.floor(total / 12), month: (((total % 12) + 12) % 12) + 1 };
}

export type MonthCell = { date: string; inMonth: boolean };

export function buildMonthCells(year: number, month: number): MonthCell[] {
  const offset = firstWeekdayOfMonth(year, month);
  const cells: MonthCell[] = [];
  for (let pad = offset; pad > 0; pad--) {
    cells.push({ date: localDateString(new Date(year, month - 1, 1 - pad)), inMonth: false });
  }
  for (let day = 1; day <= daysInMonth(year, month); day++) {
    cells.push({ date: localDateString(new Date(year, month - 1, day)), inMonth: true });
  }
  return cells;
}
