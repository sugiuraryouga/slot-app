import { formatDiff } from "../../lib/format";
import type { BalanceRecord } from "../../types/domain";
import { BalanceForm } from "./BalanceForm";
import { RecordList } from "./RecordList";

type BalanceTabProps = {
  records: BalanceRecord[];
  total: number;
  onAddRecord: (date: string, investment: number, payout: number) => void;
  onDeleteRecord: (id: string) => void;
};

export function BalanceTab({ records, total, onAddRecord, onDeleteRecord }: BalanceTabProps) {
  return (
    <section className="tab-panel active">
      <BalanceForm onSubmit={onAddRecord} />
      <div className="balance-summary">
        累計収支: <span>{formatDiff(total)}</span>
      </div>
      <RecordList records={records} onDelete={onDeleteRecord} />
    </section>
  );
}
