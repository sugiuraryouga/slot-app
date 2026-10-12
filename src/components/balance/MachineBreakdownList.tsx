import { formatDiff } from "../../lib/format";
import type { MachineBreakdownRow } from "../../lib/machineBreakdown";

type MachineBreakdownListProps = {
  breakdown: MachineBreakdownRow[];
  onSelect: (row: MachineBreakdownRow) => void;
};

export function MachineBreakdownList({ breakdown, onSelect }: MachineBreakdownListProps) {
  if (breakdown.length === 0) {
    return <p className="empty-hint">まだ記録がありません</p>;
  }

  return (
    <ul className="machine-breakdown-list">
      {breakdown.map((row) => (
        <li key={row.machineId ?? "none"}>
          <button
            type="button"
            className="machine-breakdown-item"
            onClick={() => onSelect(row)}
          >
            <span className="mb-name">{row.name}</span>
            <span className={`mb-total ${row.total >= 0 ? "positive" : "negative"}`}>
              {formatDiff(row.total)}
            </span>
            <span className="mb-count">{row.count}回</span>
            <span className="mb-hyena">ハイエナ {formatDiff(row.hyenaTotal)}</span>
            <span className="mb-settei">設定狙い {formatDiff(row.setteiTotal)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
