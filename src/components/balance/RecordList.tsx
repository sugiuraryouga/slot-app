import { formatDiff } from "../../lib/format";
import type { BalanceRecord, Machine } from "../../types/domain";

type RecordListProps = {
  records: BalanceRecord[];
  machines: Machine[];
  onDelete: (id: string) => void;
};

function machineName(machines: Machine[], machineId: string | undefined): string {
  if (!machineId) return "-";
  return machines.find((m) => m.id === machineId)?.name ?? "(削除済み機種)";
}

export function RecordList({ records, machines, onDelete }: RecordListProps) {
  if (records.length === 0) {
    return <p className="empty-hint">まだ記録がありません</p>;
  }

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <ul className="record-list">
      {sorted.map((rec) => (
        <li key={rec.id} className="record-item">
          <span className="rec-date">{rec.date}</span>
          {rec.investment !== undefined && rec.payout !== undefined ? (
            <span className="rec-nums">
              投資 {rec.investment.toLocaleString("ja-JP")} / 回収{" "}
              {rec.payout.toLocaleString("ja-JP")}
            </span>
          ) : (
            <span className="rec-machine">{machineName(machines, rec.machineId)}</span>
          )}
          <span className={`rec-diff ${rec.diff >= 0 ? "positive" : "negative"}`}>
            {formatDiff(rec.diff)}
          </span>
          <button
            type="button"
            className="rec-delete"
            aria-label={`${rec.date}の記録を削除`}
            onClick={() => onDelete(rec.id)}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
