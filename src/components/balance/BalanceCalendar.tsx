import { buildMonthCells, localDateString } from "../../lib/date";
import { formatAmount } from "../../lib/format";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

type BalanceCalendarProps = {
  year: number;
  month: number; // 1-12
  dailyTotals: Record<string, number>;
  onSelectDate: (date: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
};

export function BalanceCalendar({
  year,
  month,
  dailyTotals,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: BalanceCalendarProps) {
  const cells = buildMonthCells(year, month);
  const today = localDateString();
  const monthPrefix = `${year}-${String(month).padStart(2, "0")}-`;
  const monthDates = Object.keys(dailyTotals).filter((d) => d.startsWith(monthPrefix));
  const monthTotal = monthDates.reduce((sum, d) => sum + dailyTotals[d], 0);

  return (
    <div className="balance-calendar">
      <div className="calendar-header">
        <button type="button" className="icon-btn" aria-label="前の月" onClick={onPrevMonth}>
          ‹
        </button>
        <span className="calendar-title">
          {year}年{month}月
          {monthDates.length > 0 && (
            <span
              className={`calendar-month-total ${monthTotal >= 0 ? "positive" : "negative"}`}
              aria-label="月間収支"
            >
              {formatAmount(monthTotal)}
            </span>
          )}
        </span>
        <button type="button" className="icon-btn" aria-label="次の月" onClick={onNextMonth}>
          ›
        </button>
      </div>
      <div className="calendar-weekdays">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="calendar-grid">
        {cells.map((cell) => {
          if (!cell.inMonth) return <span key={cell.date} className="cal-cell empty" />;
          const total = dailyTotals[cell.date];
          return (
            <button
              key={cell.date}
              type="button"
              className={`cal-cell${cell.date === today ? " today" : ""}`}
              onClick={() => onSelectDate(cell.date)}
            >
              <span className="cal-day-num">{Number(cell.date.slice(-2))}</span>
              {total !== undefined && (
                <span className={`cal-day-total ${total >= 0 ? "positive" : "negative"}`}>
                  {formatAmount(total)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
