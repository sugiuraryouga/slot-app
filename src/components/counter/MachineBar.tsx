import type { Machine } from "../../types/domain";
import { MachineSelect } from "../common/MachineSelect";

type MachineBarProps = {
  machines: Machine[];
  currentMachineId: string;
  onSelect: (machineId: string) => void;
  onAdd: () => void;
  onRename: (machineId: string) => void;
  onDelete: (machineId: string) => void;
};

export function MachineBar({
  machines,
  currentMachineId,
  onSelect,
  onAdd,
  onRename,
  onDelete,
}: MachineBarProps) {
  return (
    <div className="machine-bar">
      <MachineSelect machines={machines} value={currentMachineId} onChange={onSelect} />
      <button type="button" className="icon-btn" aria-label="機種を追加" onClick={onAdd}>
        ＋
      </button>
      <button
        type="button"
        className="icon-btn"
        aria-label="機種名を変更"
        onClick={() => onRename(currentMachineId)}
      >
        ✎
      </button>
      <button
        type="button"
        className="icon-btn danger"
        aria-label="機種を削除"
        onClick={() => onDelete(currentMachineId)}
      >
        🗑
      </button>
    </div>
  );
}
