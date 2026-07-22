import { useCallback, useState } from "react";
import { BalanceTab } from "./components/balance/BalanceTab";
import { CounterTab } from "./components/counter/CounterTab";
import { ModalHost } from "./components/modal/ModalHost";
import { TabBar, type TabKey } from "./components/TabBar";
import { useDialog } from "./hooks/useDialog";
import { useMachinesStore } from "./hooks/useMachinesStore";
import { useRecordsStore } from "./hooks/useRecordsStore";
import type { SessionSlice, SessionState } from "./types/domain";

const EMPTY_SESSION: SessionSlice = { rotation: "", events: {} };

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("counter");
  const [sessionState, setSessionState] = useState<SessionState>({});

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

  return (
    <>
      <header className="app-header">
        <h1>カウントアプリ</h1>
        <TabBar activeTab={activeTab} onChange={setActiveTab} />
      </header>
      <main>
        {activeTab === "counter" ? (
          <CounterTab
            machines={machinesStore.machines}
            currentMachine={machinesStore.currentMachine}
            currentMachineId={machinesStore.currentMachineId}
            onSelectMachine={machinesStore.selectMachine}
            onAddMachine={machinesStore.addMachine}
            onRenameMachine={machinesStore.renameMachine}
            onDeleteMachine={machinesStore.deleteMachine}
            onAddEventButton={machinesStore.addEventButton}
            onRenameEventButton={machinesStore.renameEventButton}
            onDeleteEventButton={machinesStore.deleteEventButton}
            session={session}
            onRotationChange={handleRotationChange}
            onIncrement={handleIncrement}
            onDecrement={handleDecrement}
            onResetAll={handleResetAll}
          />
        ) : (
          <BalanceTab
            records={recordsStore.records}
            total={recordsStore.total}
            onAddRecord={recordsStore.addRecord}
            onDeleteRecord={recordsStore.deleteRecord}
          />
        )}
      </main>
      <ModalHost dialog={dialog} />
    </>
  );
}
