import type { Machine } from "../../types/domain";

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
      <select
        aria-label="機種"
        value={currentMachineId}
        onChange={(e) => onSelect(e.target.value)}
      >
        {machines.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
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
