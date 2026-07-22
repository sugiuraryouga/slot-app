import { buildExportPayload } from "../../lib/exportData";
import type { BalanceRecord, Machine } from "../../types/domain";

type SettingsTabProps = {
  machines: Machine[];
  records: BalanceRecord[];
  onAddMachine: () => void;
  onRenameMachine: (machineId: string) => void;
  onDeleteMachine: (machineId: string) => void;
  onDeleteAllData: () => void;
};

export function SettingsTab({
  machines,
  records,
  onAddMachine,
  onRenameMachine,
  onDeleteMachine,
  onDeleteAllData,
}: SettingsTabProps) {
  function handleExport() {
    const payload = buildExportPayload(machines, records);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `slotcount-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="tab-panel active">
      <h2 className="settings-section-title">機種の管理</h2>
      <ul className="machine-manage-list">
        {machines.map((m) => (
          <li key={m.id} className="machine-manage-item">
            <span className="machine-manage-name">{m.name}</span>
            <button
              type="button"
              className="icon-btn"
              aria-label={`${m.name}の名称を変更`}
              onClick={() => onRenameMachine(m.id)}
            >
              ✎
            </button>
            <button
              type="button"
              className="icon-btn danger"
              aria-label={`${m.name}を削除`}
              onClick={() => onDeleteMachine(m.id)}
            >
              🗑
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="add-event-btn" onClick={onAddMachine}>
        ＋ 機種を追加
      </button>

      <h2 className="settings-section-title">データ管理</h2>
      <button type="button" className="submit-btn" onClick={handleExport}>
        データをエクスポート
      </button>
      <button type="button" className="danger-btn" onClick={onDeleteAllData}>
        全データを削除
      </button>
    </section>
  );
}
