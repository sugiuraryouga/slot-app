import { useMemo, useState } from "react";
import { localDateString, shiftMonth } from "../../lib/date";
import { formatAmount, formatDiff } from "../../lib/format";
import { type MachineBreakdownRow, buildMachineBreakdown } from "../../lib/machineBreakdown";
import type { BalanceRecord, Machine, PlayType } from "../../types/domain";
import { BalanceCalendar } from "./BalanceCalendar";
import { BalanceForm } from "./BalanceForm";
import { HoursAdjuster } from "./HoursAdjuster";
import { MachineBreakdownList } from "./MachineBreakdownList";
import { MachineDetail } from "./MachineDetail";
import { MonthTrendChart } from "./MonthTrendChart";
import { RecordList } from "./RecordList";

type BalanceView = "calendar" | "byMachine";

type BalanceTabProps = {
  records: BalanceRecord[];
  total: number;
  totalHours: number;
  hourlyRate: number | null;
  dailyTotals: Record<string, number>;
  machines: Machine[];
  currentMachineId: string;
  onSelectMachine: (machineId: string) => void;
  onAddMachine: () => void;
  onAddRecord: (date: string, machineId: string, diff: number, playType: PlayType) => void;
  onDeleteRecord: (id: string) => void;
  onAdjustHours: (delta: number) => void;
};

export function BalanceTab({
  records,
  total,
  totalHours,
  hourlyRate,
  dailyTotals,
  machines,
  currentMachineId,
  onSelectMachine,
  onAddMachine,
  onAddRecord,
  onDeleteRecord,
  onAdjustHours,
}: BalanceTabProps) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);
  // 収支タブを開いたら当日の入力画面から始める(‹でカレンダーへ)
  const [selectedDate, setSelectedDate] = useState<string | null>(() => localDateString());
  const [view, setView] = useState<BalanceView>("calendar");
  const [selectedBreakdownRow, setSelectedBreakdownRow] = useState<MachineBreakdownRow | null>(
    null,
  );

  const breakdown = useMemo(() => buildMachineBreakdown(machines, records), [machines, records]);

  function switchView(nextView: BalanceView) {
    setView(nextView);
    setSelectedBreakdownRow(null);
  }

  if (selectedDate) {
    const dayRecords = records.filter((r) => r.date === selectedDate);
    const dayTotal = dayRecords.reduce((sum, r) => sum + r.diff, 0);
    return (
      <section className="tab-panel active">
        <div className="day-detail-header">
          <button
            type="button"
            className="icon-btn"
            aria-label="カレンダーに戻る"
            onClick={() => setSelectedDate(null)}
          >
            ‹
          </button>
          <h2>{selectedDate}</h2>
          <span className={dayTotal >= 0 ? "positive" : "negative"}>{formatDiff(dayTotal)}</span>
        </div>
        <BalanceForm
          machines={machines}
          currentMachineId={currentMachineId}
          onSelectMachine={onSelectMachine}
          onAddMachine={onAddMachine}
          onSubmit={(machineId, diff, playType) =>
            onAddRecord(selectedDate, machineId, diff, playType)
          }
        />
        <RecordList records={dayRecords} machines={machines} onDelete={onDeleteRecord} />
      </section>
    );
  }

  return (
    <section className="tab-panel active">
      <div className="balance-summary">
        <div>
          累計収支:{" "}
          <span className={total >= 0 ? "positive" : "negative"}>{formatAmount(total)}</span>
        </div>
        <div>
          時給:{" "}
          {hourlyRate === null ? (
            <span>-</span>
          ) : (
            <span className={hourlyRate >= 0 ? "positive" : "negative"}>
              {formatAmount(hourlyRate)}
            </span>
          )}
        </div>
      </div>
      <div className="view-toggle">
        <button
          type="button"
          className={`tab-btn${view === "calendar" ? " active" : ""}`}
          onClick={() => switchView("calendar")}
        >
          カレンダー
        </button>
        <button
          type="button"
          className={`tab-btn${view === "byMachine" ? " active" : ""}`}
          onClick={() => switchView("byMachine")}
        >
          機種別一覧
        </button>
      </div>
      {view === "calendar" ? (
        <>
          <BalanceCalendar
            year={viewYear}
            month={viewMonth}
            dailyTotals={dailyTotals}
            onSelectDate={setSelectedDate}
            onPrevMonth={() => {
              const shifted = shiftMonth(viewYear, viewMonth, -1);
              setViewYear(shifted.year);
              setViewMonth(shifted.month);
            }}
            onNextMonth={() => {
              const shifted = shiftMonth(viewYear, viewMonth, 1);
              setViewYear(shifted.year);
              setViewMonth(shifted.month);
            }}
          />
          <HoursAdjuster totalHours={totalHours} onAdjust={onAdjustHours} />
          <MonthTrendChart year={viewYear} month={viewMonth} dailyTotals={dailyTotals} />
        </>
      ) : selectedBreakdownRow ? (
        <MachineDetail
          machineName={selectedBreakdownRow.name}
          records={records.filter((r) => (r.machineId ?? null) === selectedBreakdownRow.machineId)}
          machines={machines}
          onBack={() => setSelectedBreakdownRow(null)}
          onDeleteRecord={onDeleteRecord}
        />
      ) : (
        <MachineBreakdownList breakdown={breakdown} onSelect={setSelectedBreakdownRow} />
      )}
    </section>
  );
}
