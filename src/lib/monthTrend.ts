export type TrendPoint = {
  day: number; // 1-31
  diff: number; // その日の収支
  total: number; // 月初(0円)からその日までの累計
};

export type MonthTrend = {
  points: TrendPoint[];
  final: number; // 最終記録日までの月計
  lowest: TrendPoint | null; // 累計が最も低かった日
};

// 日別収支(YYYY-MM-DD → 金額)から、指定月の月内累計の推移を作る。月初を0円とし、導入前の累計は含めない
export function buildMonthTrend(
  year: number,
  month: number,
  dailyTotals: Record<string, number>,
): MonthTrend {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  const days = Object.keys(dailyTotals)
    .filter((date) => date.startsWith(prefix))
    .sort();

  const points: TrendPoint[] = [];
  let total = 0;
  let lowest: TrendPoint | null = null;
  for (const date of days) {
    const diff = dailyTotals[date];
    total += diff;
    const point = { day: Number(date.slice(-2)), diff, total };
    points.push(point);
    if (!lowest || point.total < lowest.total) lowest = point;
  }

  return { points, final: total, lowest };
}
