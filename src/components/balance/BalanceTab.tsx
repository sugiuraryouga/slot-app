import { useState } from "react";
import { shiftMonth } from "../../lib/date";
import { formatDiff } from "../../lib/format";
import type { BalanceRecord, Machine } from "../../types/domain";
import { BalanceCalendar } from "./BalanceCalendar";
import { BalanceForm } from "./BalanceForm";
import { RecordList } from "./RecordList";

type BalanceTabProps = {
  records: BalanceRecord[];
  total: number;
  dailyTotals: Record<string, number>;
  machines: Machine[];
  currentMachineId: string;
  onSelectMachine: (machineId: string) => void;
  onAddMachine: () => void;
  onAddRecord: (date: string, machineId: string, diff: number) => void;
  onDeleteRecord: (id: string) => void;
};

export function BalanceTab({
  records,
  total,
  dailyTotals,
  machines,
  currentMachineId,
  onSelectMachine,
  onAddMachine,
  onAddRecord,
  onDeleteRecord,
}: BalanceTabProps) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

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
          onSubmit={(machineId, diff) => onAddRecord(selectedDate, machineId, diff)}
        />
        <RecordList records={dayRecords} machines={machines} onDelete={onDeleteRecord} />
      </section>
    );
  }

  return (
    <section className="tab-panel active">
      <div className="balance-summary">
        累計収支: <span>{formatDiff(total)}</span>
      </div>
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
    </section>
  );
}
