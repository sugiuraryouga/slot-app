import { useState } from "react";
import type { BalanceBaseline } from "../../types/domain";

type Sign = "plus" | "minus";

type BaselineFormProps = {
  baseline: BalanceBaseline;
  onSave: (baseline: BalanceBaseline) => void;
};

// アプリ導入前までの累計稼働時間・累計収支を入力する。累計表示に加算される
export function BaselineForm({ baseline, onSave }: BaselineFormProps) {
  const [hours, setHours] = useState(String(baseline.hours));
  const [sign, setSign] = useState<Sign>(baseline.diff < 0 ? "minus" : "plus");
  const [amount, setAmount] = useState(String(Math.abs(baseline.diff)));
  const [saved, setSaved] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const hoursNum = hours.trim() === "" ? 0 : Number(hours);
    const amountNum = amount.trim() === "" ? 0 : Number(amount);
    if (Number.isNaN(hoursNum) || hoursNum < 0 || Number.isNaN(amountNum) || amountNum < 0) return;
    onSave({ hours: hoursNum, diff: sign === "minus" ? -amountNum : amountNum });
    setSaved(true);
  }

  function edited<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v);
      setSaved(false);
    };
  }

  return (
    <form className="balance-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="baselineHours">稼働時間</label>
        <input
          id="baselineHours"
          className="amount-input"
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          placeholder="0"
          value={hours}
          onChange={(e) => edited(setHours)(e.target.value)}
        />
      </div>
      <div className="field">
        <span>収支</span>
        <div className="sign-toggle">
          <button
            type="button"
            className={`sign-btn plus${sign === "plus" ? " active" : ""}`}
            onClick={() => edited(setSign)("plus")}
          >
            ＋勝ち
          </button>
          <button
            type="button"
            className={`sign-btn minus${sign === "minus" ? " active" : ""}`}
            onClick={() => edited(setSign)("minus")}
          >
            －負け
          </button>
        </div>
      </div>
      <div className="field">
        <label htmlFor="baselineAmount">金額</label>
        <input
          id="baselineAmount"
          className="amount-input"
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="0"
          value={amount}
          onChange={(e) => edited(setAmount)(e.target.value)}
        />
      </div>
      <button type="submit" className="submit-btn">
        初期値を保存
      </button>
      {saved && <p className="settings-saved">保存しました</p>}
    </form>
  );
}
