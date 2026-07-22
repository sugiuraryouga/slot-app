import { useState } from "react";
import type { Machine } from "../../types/domain";

type Sign = "plus" | "minus";

type BalanceFormProps = {
  machines: Machine[];
  currentMachineId: string;
  onSelectMachine: (machineId: string) => void;
  onAddMachine: () => void;
  onSubmit: (machineId: string, diff: number) => void;
};

export function BalanceForm({
  machines,
  currentMachineId,
  onSelectMachine,
  onAddMachine,
  onSubmit,
}: BalanceFormProps) {
  const [sign, setSign] = useState<Sign>("plus");
  const [amount, setAmount] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amountNum = Number(amount);
    if (Number.isNaN(amountNum) || amountNum < 0) return;
    onSubmit(currentMachineId, sign === "minus" ? -amountNum : amountNum);
    setAmount("");
  }

  return (
    <form className="balance-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="recordMachine">機種</label>
        <div className="machine-bar">
          <select
            id="recordMachine"
            aria-label="機種"
            value={currentMachineId}
            onChange={(e) => onSelectMachine(e.target.value)}
          >
            {machines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <button type="button" className="icon-btn" aria-label="機種を追加" onClick={onAddMachine}>
            ＋
          </button>
        </div>
      </div>
      <div className="field">
        <span>収支</span>
        <div className="sign-toggle">
          <button
            type="button"
            className={`sign-btn plus${sign === "plus" ? " active" : ""}`}
            onClick={() => setSign("plus")}
          >
            ＋勝ち
          </button>
          <button
            type="button"
            className={`sign-btn minus${sign === "minus" ? " active" : ""}`}
            onClick={() => setSign("minus")}
          >
            －負け
          </button>
        </div>
      </div>
      <div className="field">
        <label htmlFor="recordAmount">金額</label>
        <input
          id="recordAmount"
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="0"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>
      <button type="submit" className="submit-btn">
        記録を追加
      </button>
    </form>
  );
}
