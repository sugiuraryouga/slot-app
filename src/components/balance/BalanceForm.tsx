import { useState } from "react";
import type { Machine, PlayType } from "../../types/domain";
import { MachineBar } from "../common/MachineBar";
import { SlolabLink } from "../common/SlolabLink";

type Sign = "plus" | "minus";

type BalanceFormProps = {
  machines: Machine[];
  currentMachineId: string;
  onSelectMachine: (machineId: string) => void;
  onAddMachine: () => void;
  onSubmit: (machineId: string, diff: number, playType: PlayType) => void;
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
  const [playType, setPlayType] = useState<PlayType>("hyena");
  const currentMachineName = machines.find((m) => m.id === currentMachineId)?.name ?? "";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amountNum = Number(amount);
    if (Number.isNaN(amountNum) || amountNum < 0) return;
    onSubmit(currentMachineId, sign === "minus" ? -amountNum : amountNum, playType);
    setAmount("");
  }

  return (
    <form className="balance-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="recordMachine">機種</label>
        <div className="field-machine">
          <MachineBar
            id="recordMachine"
            machines={machines}
            currentMachineId={currentMachineId}
            onSelect={onSelectMachine}
            onAdd={onAddMachine}
          />
          <div className="slolab-link-row">
            <SlolabLink variant="text" machineName={currentMachineName} />
          </div>
        </div>
      </div>
      <div className="field">
        <span>種別</span>
        <div className="playtype-toggle">
          <button
            type="button"
            className={`playtype-btn hyena${playType === "hyena" ? " active" : ""}`}
            onClick={() => setPlayType("hyena")}
          >
            ハイエナ
          </button>
          <button
            type="button"
            className={`playtype-btn settei${playType === "settei" ? " active" : ""}`}
            onClick={() => setPlayType("settei")}
          >
            設定狙い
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
          className="amount-input"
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
