import { useCallback, useState } from "react";
import { TabBar, type TabKey } from "./components/TabBar";
import { BalanceTab } from "./components/balance/BalanceTab";
import { CounterTab } from "./components/counter/CounterTab";
import { ModalHost } from "./components/modal/ModalHost";
import { SettingsTab } from "./components/settings/SettingsTab";
import { useDialog } from "./hooks/useDialog";
import { useMachinesStore } from "./hooks/useMachinesStore";
import { useRecordsStore } from "./hooks/useRecordsStore";
import type { SessionSlice, SessionState } from "./types/domain";

const EMPTY_SESSION: SessionSlice = { rotation: "", events: {} };

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("balance");
  const [tabResetKey, setTabResetKey] = useState(0);
  const [sessionState, setSessionState] = useState<SessionState>({});

  function handleTabChange(tab: TabKey) {
    setActiveTab(tab);
    setTabResetKey((prev) => prev + 1);
  }

  const dialog = useDialog();

  const handleMachineDeleted = useCallback((machineId: string) => {
    setSessionState((prev) => {
      if (!(machineId in prev)) return prev;
      const next = { ...prev };
      delete next[machineId];
      return next;
    });
  }, []);

  const handleEventButtonDeleted = useCallback((machineId: string, buttonId: string) => {
    setSessionState((prev) => {
      const slice = prev[machineId];
      if (!slice || !(buttonId in slice.events)) return prev;
      const nextEvents = { ...slice.events };
      delete nextEvents[buttonId];
      return { ...prev, [machineId]: { ...slice, events: nextEvents } };
    });
  }, []);

  const machinesStore = useMachinesStore({
    dialog,
    onMachineDeleted: handleMachineDeleted,
    onEventButtonDeleted: handleEventButtonDeleted,
  });
  const recordsStore = useRecordsStore(dialog);

  const { currentMachineId } = machinesStore;
  const session = sessionState[currentMachineId] ?? EMPTY_SESSION;

  function handleRotationChange(value: string) {
    setSessionState((prev) => ({
      ...prev,
      [currentMachineId]: { ...(prev[currentMachineId] ?? EMPTY_SESSION), rotation: value },
    }));
  }

  function handleIncrement(buttonId: string) {
    setSessionState((prev) => {
      const slice = prev[currentMachineId] ?? EMPTY_SESSION;
      const current = slice.events[buttonId] ?? 0;
      return {
        ...prev,
        [currentMachineId]: {
          ...slice,
          events: { ...slice.events, [buttonId]: current + 1 },
        },
      };
    });
  }

  function handleDecrement(buttonId: string) {
    setSessionState((prev) => {
      const slice = prev[currentMachineId] ?? EMPTY_SESSION;
      const current = slice.events[buttonId] ?? 0;
      return {
        ...prev,
        [currentMachineId]: {
          ...slice,
          events: { ...slice.events, [buttonId]: Math.max(0, current - 1) },
        },
      };
    });
  }

  async function handleResetAll() {
    const confirmed = await dialog.openConfirm({
      title: "全リセット",
      message: "現在の機種の回転数・カウントを全てリセットしますか？",
      danger: true,
    });
    if (!confirmed) return;
    setSessionState((prev) => {
      const slice = prev[currentMachineId] ?? EMPTY_SESSION;
      const resetEvents: Record<string, number> = {};
      for (const key of Object.keys(slice.events)) resetEvents[key] = 0;
      return { ...prev, [currentMachineId]: { rotation: "", events: resetEvents } };
    });
  }

  async function handleDeleteAllData() {
    const confirmed = await dialog.openConfirm({
      title: "全データを削除",
      message:
        "登録されている全ての機種・カウントボタン・収支記録・稼働時間を削除し、収支の初期値もリセットします。この操作は元に戻せません。",
      danger: true,
    });
    if (!confirmed) return;
    machinesStore.resetMachines();
    recordsStore.resetRecords();
    setSessionState({});
  }

  let content: React.ReactNode;
  if (activeTab === "counter") {
    content = (
      <CounterTab
        machines={machinesStore.machines}
        currentMachine={machinesStore.currentMachine}
        currentMachineId={machinesStore.currentMachineId}
        onSelectMachine={machinesStore.selectMachine}
        onAddMachine={machinesStore.addMachine}
        onAddEventButton={machinesStore.addEventButton}
        onRenameEventButton={machinesStore.renameEventButton}
        onDeleteEventButton={machinesStore.deleteEventButton}
        session={session}
        onRotationChange={handleRotationChange}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onResetAll={handleResetAll}
      />
    );
  } else if (activeTab === "balance") {
    content = (
      <BalanceTab
        records={recordsStore.records}
        total={recordsStore.total}
        totalHours={recordsStore.totalHours}
        hourlyRate={recordsStore.hourlyRate}
        dailyTotals={recordsStore.dailyTotals}
        machines={machinesStore.machines}
        currentMachineId={machinesStore.currentMachineId}
        onSelectMachine={machinesStore.selectMachine}
        onAddMachine={machinesStore.addMachine}
        onAddRecord={recordsStore.addRecord}
        onDeleteRecord={recordsStore.deleteRecord}
        onAdjustHours={recordsStore.adjustHours}
      />
    );
  } else {
    content = (
      <SettingsTab
        machines={machinesStore.machines}
        records={recordsStore.records}
        dailyHours={recordsStore.dailyHours}
        baseline={recordsStore.baseline}
        addedHours={recordsStore.addedHours}
        onSaveBaseline={recordsStore.setBaseline}
        onAddMachine={machinesStore.addMachine}
        onRenameMachine={machinesStore.renameMachine}
        onDeleteMachine={machinesStore.deleteMachine}
        onDeleteMachines={machinesStore.deleteMachines}
        onDeleteAllData={handleDeleteAllData}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-top">
          <div className="app-title-group">
            <h1>カウントアプリ</h1>
            <a
              className="app-header-link"
              href="https://slolaboratory.com/top/"
              target="_blank"
              rel="noopener noreferrer"
            >
              すろらぼ ↗
            </a>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="設定"
            onClick={() => handleTabChange("settings")}
          >
            ⚙
          </button>
        </div>
        <TabBar activeTab={activeTab} onChange={handleTabChange} />
      </header>
      <main key={tabResetKey}>{content}</main>
      <ModalHost dialog={dialog} />
    </div>
  );
}
