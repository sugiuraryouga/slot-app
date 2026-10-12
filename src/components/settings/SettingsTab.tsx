import { useState } from "react";
import { buildExportPayload } from "../../lib/exportData";
import type { BalanceRecord, Machine } from "../../types/domain";

type SettingsTabProps = {
  machines: Machine[];
  records: BalanceRecord[];
  onAddMachine: () => void;
  onRenameMachine: (machineId: string) => void;
  onDeleteMachine: (machineId: string) => void;
  onDeleteMachines: (machineIds: string[]) => void;
  onDeleteAllData: () => void;
};

export function SettingsTab({
  machines,
  records,
  onAddMachine,
  onRenameMachine,
  onDeleteMachine,
  onDeleteMachines,
  onDeleteAllData,
}: SettingsTabProps) {
  const [query, setQuery] = useState("");
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const trimmedQuery = query.trim();
  const filteredMachines = trimmedQuery
    ? machines.filter((m) => m.name.includes(trimmedQuery))
    : machines;

  function toggleSelected(machineId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(machineId)) next.delete(machineId);
      else next.add(machineId);
      return next;
    });
  }

  function handleCancelSelect() {
    setSelectMode(false);
    setSelectedIds(new Set());
  }

  function handleBulkDelete() {
    onDeleteMachines(Array.from(selectedIds));
    setSelectMode(false);
    setSelectedIds(new Set());
  }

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
      <input
        type="text"
        className="machine-filter-input"
        placeholder="機種名で検索"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {filteredMachines.length === 0 ? (
        <p className="empty-hint">該当する機種がありません</p>
      ) : (
        <ul className="machine-manage-list">
          {filteredMachines.map((m) =>
            selectMode ? (
              <li key={m.id} className="machine-manage-item">
                <label className="machine-manage-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(m.id)}
                    onChange={() => toggleSelected(m.id)}
                  />
                  <span className="machine-manage-name">{m.name}</span>
                </label>
              </li>
            ) : (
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
            ),
          )}
        </ul>
      )}

      {selectMode ? (
        <div className="machine-bulk-actions">
          <button type="button" className="submit-btn" onClick={handleCancelSelect}>
            キャンセル
          </button>
          <button
            type="button"
            className="danger-btn"
            disabled={selectedIds.size === 0}
            onClick={handleBulkDelete}
          >
            選択した機種を削除({selectedIds.size}件)
          </button>
        </div>
      ) : (
        <>
          <button type="button" className="add-event-btn" onClick={onAddMachine}>
            ＋ 機種を追加
          </button>
          <button
            type="button"
            className="select-mode-btn"
            onClick={() => setSelectMode(true)}
          >
            チェックリストで削除する機種を選ぶ
          </button>
        </>
      )}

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
