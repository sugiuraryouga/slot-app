import type { Machine } from "../../types/domain";
import { MachineSelect } from "./MachineSelect";

type MachineBarProps = {
  machines: Machine[];
  currentMachineId: string;
  onSelect: (machineId: string) => void;
  onAdd: () => void;
  id?: string;
};

// 機種の改名・削除は設定画面で行う。ここでは選択と追加のみ
export function MachineBar({ machines, currentMachineId, onSelect, onAdd, id }: MachineBarProps) {
  return (
    <div className="machine-bar">
      <MachineSelect id={id} machines={machines} value={currentMachineId} onChange={onSelect} />
      <button type="button" className="icon-btn" aria-label="機種を追加" onClick={onAdd}>
        ＋
      </button>
    </div>
  );
}
