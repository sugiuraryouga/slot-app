import { useState } from "react";
import { useImeSafeQuery } from "../../hooks/useImeSafeQuery";
import { buildExportPayload } from "../../lib/exportData";
import type { BalanceBaseline, BalanceRecord, DailyHours, Machine } from "../../types/domain";
import { SlolabLink } from "../common/SlolabLink";
import { BaselineForm } from "./BaselineForm";

type SettingsTabProps = {
  machines: Machine[];
  records: BalanceRecord[];
  dailyHours: DailyHours;
  baseline: BalanceBaseline;
  addedHours: number;
  onSaveBaseline: (baseline: BalanceBaseline) => void;
  onAddMachine: () => void;
  onRenameMachine: (machineId: string) => void;
  onDeleteMachine: (machineId: string) => void;
  onDeleteMachines: (machineIds: string[]) => void;
  onDeleteAllData: () => void;
};

export function SettingsTab({
  machines,
  records,
  dailyHours,
  baseline,
  addedHours,
  onSaveBaseline,
  onAddMachine,
  onRenameMachine,
  onDeleteMachine,
  onDeleteMachines,
  onDeleteAllData,
}: SettingsTabProps) {
  const { query, inputProps: queryInputProps } = useImeSafeQuery();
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
    const payload = buildExportPayload(machines, records, dailyHours, baseline, addedHours);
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
      <h2 className="settings-section-title">収支の初期値</h2>
      <p className="settings-hint">
        アプリ導入前までの累計。収支タブの累計収支・稼働・時給に加算されます
      </p>
      <BaselineForm baseline={baseline} onSave={onSaveBaseline} />

      <h2 className="settings-section-title">機種の管理</h2>
      <input
        type="text"
        className="machine-filter-input"
        placeholder="機種名で検索"
        {...queryInputProps}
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
                <SlolabLink variant="icon" machineName={m.name} />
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
          <button type="button" className="select-mode-btn" onClick={() => setSelectMode(true)}>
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
