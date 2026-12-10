import { useCallback, useState } from "react";
import { uid } from "../lib/id";
import {
  defaultMachines,
  loadLastMachineId,
  loadMachines,
  saveLastMachineId,
  saveMachines,
} from "../lib/storage";
import type { Machine } from "../types/domain";
import type { UseDialogResult } from "./useDialog";

type DialogApi = Pick<UseDialogResult, "openPrompt" | "openConfirm" | "openAlert">;

type UseMachinesStoreOptions = {
  dialog: DialogApi;
  onMachineDeleted?: (machineId: string) => void;
  onEventButtonDeleted?: (machineId: string, buttonId: string) => void;
};

function pickInitialMachineId(machines: Machine[]): string {
  const lastId = loadLastMachineId();
  if (lastId && machines.some((m) => m.id === lastId)) return lastId;
  return machines[0].id;
}

export function useMachinesStore({
  dialog,
  onMachineDeleted,
  onEventButtonDeleted,
}: UseMachinesStoreOptions) {
  const [machines, setMachines] = useState<Machine[]>(() => loadMachines());
  // Reuses the `machines` initializer's result instead of calling loadMachines()
  // again, so a first run (no persisted data) doesn't seed two default
  // machines with two different random ids that never match each other.
  const [currentMachineId, setCurrentMachineId] = useState<string>(() =>
    pickInitialMachineId(machines),
  );

  const currentMachine = machines.find((m) => m.id === currentMachineId) ?? machines[0];

  const selectMachine = useCallback((machineId: string) => {
    setCurrentMachineId(machineId);
    saveLastMachineId(machineId);
  }, []);

  const addMachine = useCallback(async () => {
    const name = await dialog.openPrompt({
      title: "機種を追加",
      placeholder: "例: マイジャグラーV",
      suggest: true,
    });
    if (name === null) return;
    const newMachine: Machine = { id: uid(), name, buttons: [] };
    setMachines((prev) => {
      const next = [...prev, newMachine];
      saveMachines(next);
      return next;
    });
    selectMachine(newMachine.id);
  }, [dialog, selectMachine]);

  const renameMachine = useCallback(
    async (machineId: string) => {
      const target = machines.find((m) => m.id === machineId);
      if (!target) return;
      const name = await dialog.openPrompt({
        title: "機種名を変更",
        initialValue: target.name,
        suggest: true,
      });
      if (name === null) return;
      setMachines((prev) => {
        const next = prev.map((m) => (m.id === machineId ? { ...m, name } : m));
        saveMachines(next);
        return next;
      });
    },
    [dialog, machines],
  );

  const deleteMachine = useCallback(
    async (machineId: string) => {
      if (machines.length <= 1) {
        await dialog.openAlert({
          title: "削除できません",
          message: "最後の機種は削除できません",
        });
        return;
      }
      const target = machines.find((m) => m.id === machineId);
      if (!target) return;
      const confirmed = await dialog.openConfirm({
        title: "機種を削除",
        message: `「${target.name}」を削除しますか？(ボタン構成も削除されます)`,
        danger: true,
      });
      if (!confirmed) return;
      const next = machines.filter((m) => m.id !== machineId);
      setMachines(next);
      saveMachines(next);
      onMachineDeleted?.(machineId);
      const nextCurrentId = next[0]?.id;
      if (nextCurrentId) selectMachine(nextCurrentId);
    },
    [dialog, machines, onMachineDeleted, selectMachine],
  );

  const deleteMachines = useCallback(
    async (machineIds: string[]) => {
      const targetIds = machines.filter((m) => machineIds.includes(m.id)).map((m) => m.id);
      if (targetIds.length === 0) return;
      if (targetIds.length >= machines.length) {
        await dialog.openAlert({
          title: "削除できません",
          message: "最後の機種は削除できません",
        });
        return;
      }
      const confirmed = await dialog.openConfirm({
        title: "機種を削除",
        message: `選択した${targetIds.length}件の機種を削除しますか？(ボタン構成も削除されます)`,
        danger: true,
      });
      if (!confirmed) return;
      const idSet = new Set(targetIds);
      const next = machines.filter((m) => !idSet.has(m.id));
      setMachines(next);
      saveMachines(next);
      for (const id of targetIds) onMachineDeleted?.(id);
      const nextCurrentId = next[0]?.id;
      if (nextCurrentId) selectMachine(nextCurrentId);
    },
    [dialog, machines, onMachineDeleted, selectMachine],
  );

  const addEventButton = useCallback(async () => {
    const name = await dialog.openPrompt({
      title: "カウントボタンを追加",
      placeholder: "例: 強チェリー",
    });
    if (name === null) return;
    const newButton = { id: uid(), name };
    setMachines((prev) => {
      const next = prev.map((m) =>
        m.id === currentMachineId ? { ...m, buttons: [...m.buttons, newButton] } : m,
      );
      saveMachines(next);
      return next;
    });
    return newButton.id;
  }, [currentMachineId, dialog]);

  const renameEventButton = useCallback(
    async (buttonId: string) => {
      const button = currentMachine?.buttons.find((b) => b.id === buttonId);
      if (!button) return;
      const name = await dialog.openPrompt({
        title: "カウントボタンの名称を変更",
        initialValue: button.name,
      });
      if (name === null) return;
      setMachines((prev) => {
        const next = prev.map((m) =>
          m.id === currentMachineId
            ? { ...m, buttons: m.buttons.map((b) => (b.id === buttonId ? { ...b, name } : b)) }
            : m,
        );
        saveMachines(next);
        return next;
      });
    },
    [currentMachine, currentMachineId, dialog],
  );

  const deleteEventButton = useCallback(
    async (buttonId: string) => {
      const button = currentMachine?.buttons.find((b) => b.id === buttonId);
      if (!button) return;
      const confirmed = await dialog.openConfirm({
        title: "カウントボタンを削除",
        message: `「${button.name}」を削除しますか？`,
        danger: true,
      });
      if (!confirmed) return;
      setMachines((prev) => {
        const next = prev.map((m) =>
          m.id === currentMachineId
            ? { ...m, buttons: m.buttons.filter((b) => b.id !== buttonId) }
            : m,
        );
        saveMachines(next);
        return next;
      });
      onEventButtonDeleted?.(currentMachineId, buttonId);
    },
    [currentMachine, currentMachineId, dialog, onEventButtonDeleted],
  );

  const resetMachines = useCallback(() => {
    const fresh = defaultMachines();
    setMachines(fresh);
    saveMachines(fresh);
    selectMachine(fresh[0].id);
  }, [selectMachine]);

  return {
    machines,
    currentMachine,
    currentMachineId,
    selectMachine,
    addMachine,
    renameMachine,
    deleteMachine,
    deleteMachines,
    resetMachines,
    addEventButton,
    renameEventButton,
    deleteEventButton,
  };
}

export type UseMachinesStoreResult = ReturnType<typeof useMachinesStore>;
