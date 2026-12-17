import { daysInMonth } from "../../lib/date";
import { formatDiff } from "../../lib/format";
import { buildMonthTrend } from "../../lib/monthTrend";

type MonthTrendChartProps = {
  year: number;
  month: number; // 1-12
  dailyTotals: Record<string, number>;
};

const WIDTH = 300;
const HEIGHT = 120;
const PAD_X = 8;
const PAD_Y = 12;

// カレンダー下の月内収支推移。月初0円からの累計を折れ線で表し、月計と最も下がった日を添える
export function MonthTrendChart({ year, month, dailyTotals }: MonthTrendChartProps) {
  const trend = buildMonthTrend(year, month, dailyTotals);
  if (trend.points.length === 0) return null;

  const lastDay = daysInMonth(year, month);
  const series = [{ day: 0, total: 0 }, ...trend.points];
  const totals = series.map((p) => p.total);
  const low = Math.min(...totals);
  const high = Math.max(...totals);
  const x = (day: number) => PAD_X + ((WIDTH - PAD_X * 2) * day) / lastDay;
  const y = (value: number) => PAD_Y + ((HEIGHT - PAD_Y * 2) * (high - value)) / (high - low || 1);
  const tone = (value: number) => (value >= 0 ? "positive" : "negative");

  return (
    <div className="month-trend">
      <div className="month-trend-header">
        <span className="month-trend-title">月内の収支推移</span>
        <span
          className={`month-trend-final ${tone(trend.final)}`}
          aria-label="最終記録日までの月計"
        >
          {formatDiff(trend.final)}
        </span>
      </div>
      <svg
        className="month-trend-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${month}月の累計推移`}
      >
        <line className="month-trend-zero" x1={0} x2={WIDTH} y1={y(0)} y2={y(0)} />
        <polyline
          className="month-trend-line"
          points={series.map((p) => `${x(p.day)},${y(p.total)}`).join(" ")}
        />
        {trend.points.map((p) => (
          <circle
            key={p.day}
            className={`month-trend-dot ${tone(p.total)}`}
            cx={x(p.day)}
            cy={y(p.total)}
            r={3.5}
          />
        ))}
      </svg>
      <div className="month-trend-axis" aria-hidden="true">
        <span>1日</span>
        <span>{lastDay}日</span>
      </div>
      {trend.lowest && trend.lowest.total < 0 && (
        <p className="month-trend-note">
          最も下がった日 {trend.lowest.day}日{" "}
          <span className="negative">{formatDiff(trend.lowest.total)}</span>
        </p>
      )}
    </div>
  );
}
