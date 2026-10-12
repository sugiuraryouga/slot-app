import { useMemo, useState } from "react";
import { formatDiff } from "../../lib/format";
import { type PeriodFilter, filterRecordsByPeriod } from "../../lib/recordFilter";
import type { BalanceRecord, Machine } from "../../types/domain";
import { RecordList } from "./RecordList";

type MachineDetailProps = {
  machineName: string;
  records: BalanceRecord[];
  machines: Machine[];
  onBack: () => void;
  onDeleteRecord: (id: string) => void;
};

export function MachineDetail({
  machineName,
  records,
  machines,
  onBack,
  onDeleteRecord,
}: MachineDetailProps) {
  const [period, setPeriod] = useState<PeriodFilter>("all");

  const filteredRecords = useMemo(
    () => filterRecordsByPeriod(records, period),
    [records, period],
  );
  const periodTotal = filteredRecords.reduce((sum, r) => sum + r.diff, 0);

  return (
    <section>
      <div className="day-detail-header">
        <button type="button" className="icon-btn" aria-label="機種別一覧に戻る" onClick={onBack}>
          ‹
        </button>
        <h2>{machineName}</h2>
        <span className={periodTotal >= 0 ? "positive" : "negative"}>
          {formatDiff(periodTotal)}
        </span>
      </div>
      <div className="view-toggle">
        <button
          type="button"
          className={`tab-btn${period === "month" ? " active" : ""}`}
          onClick={() => setPeriod("month")}
        >
          直近一ヶ月
        </button>
        <button
          type="button"
          className={`tab-btn${period === "year" ? " active" : ""}`}
          onClick={() => setPeriod("year")}
        >
          今年
        </button>
        <button
          type="button"
          className={`tab-btn${period === "all" ? " active" : ""}`}
          onClick={() => setPeriod("all")}
        >
          全体
        </button>
      </div>
      <RecordList records={filteredRecords} machines={machines} onDelete={onDeleteRecord} />
    </section>
  );
}
