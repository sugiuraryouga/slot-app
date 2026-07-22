import { useState } from "react";
import { computeDiff } from "../../lib/diff";
import { formatDiff } from "../../lib/format";
import { localDateString } from "../../lib/date";

type BalanceFormProps = {
  onSubmit: (date: string, investment: number, payout: number) => void;
};

export function BalanceForm({ onSubmit }: BalanceFormProps) {
  const [date, setDate] = useState(() => localDateString());
  const [investment, setInvestment] = useState("");
  const [payout, setPayout] = useState("");

  const diffPreview = computeDiff(investment, payout);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const investmentNum = Number(investment);
    const payoutNum = Number(payout);
    if (Number.isNaN(investmentNum) || Number.isNaN(payoutNum)) return;
    onSubmit(date || localDateString(), investmentNum, payoutNum);
    setInvestment("");
    setPayout("");
  }

  return (
    <form className="balance-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="recordDate">日付</label>
        <input
          id="recordDate"
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="recordInvestment">投資額</label>
        <input
          id="recordInvestment"
          type="number"
          inputMode="numeric"
          placeholder="0"
          required
          value={investment}
          onChange={(e) => setInvestment(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="recordPayout">回収額</label>
        <input
          id="recordPayout"
          type="number"
          inputMode="numeric"
          placeholder="0"
          required
          value={payout}
          onChange={(e) => setPayout(e.target.value)}
        />
      </div>
      <div className="field diff-field">
        <span>差引</span>
        <span>{formatDiff(diffPreview)}</span>
      </div>
      <button type="submit" className="submit-btn">
        記録を追加
      </button>
    </form>
  );
}
