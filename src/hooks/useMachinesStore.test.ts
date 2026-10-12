import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import machineList from "../data/machineList.json";
import { saveMachines } from "../lib/storage";
import { useMachinesStore } from "./useMachinesStore";

function makeDialog() {
  return {
    openPrompt: vi.fn<() => Promise<string | null>>(),
    openConfirm: vi.fn<() => Promise<boolean>>(),
    openAlert: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe("useMachinesStore", () => {
  it("seeds the default machine list and selects the first one", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useMachinesStore({ dialog }));

    expect(result.current.machines).toHaveLength(machineList.length);
    expect(result.current.currentMachine.name).toBe(machineList[0]);
  });

  it("adds a machine via the prompt dialog and selects it", async () => {
    const dialog = makeDialog();
    dialog.openPrompt.mockResolvedValue("マイジャグラーV");
    const { result } = renderHook(() => useMachinesStore({ dialog }));

    await act(async () => {
      await result.current.addMachine();
    });

    expect(result.current.machines).toHaveLength(machineList.length + 1);
    expect(result.current.currentMachine.name).toBe("マイジャグラーV");
  });

  it("does not add a machine when the prompt is cancelled", async () => {
    const dialog = makeDialog();
    dialog.openPrompt.mockResolvedValue(null);
    const { result } = renderHook(() => useMachinesStore({ dialog }));

    await act(async () => {
      await result.current.addMachine();
    });

    expect(result.current.machines).toHaveLength(machineList.length);
  });

  it("renames a machine", async () => {
    const dialog = makeDialog();
    dialog.openPrompt.mockResolvedValue("新しい名前");
    const { result } = renderHook(() => useMachinesStore({ dialog }));
    const machineId = result.current.currentMachineId;

    await act(async () => {
      await result.current.renameMachine(machineId);
    });

    expect(result.current.currentMachine.name).toBe("新しい名前");
  });

  it("refuses to delete the last remaining machine", async () => {
    saveMachines([{ id: "only", name: "唯一の機種", buttons: [] }]);
    const dialog = makeDialog();
    const { result } = renderHook(() => useMachinesStore({ dialog }));
    const machineId = result.current.currentMachineId;

    await act(async () => {
      await result.current.deleteMachine(machineId);
    });

    expect(dialog.openAlert).toHaveBeenCalledTimes(1);
    expect(dialog.openConfirm).not.toHaveBeenCalled();
    expect(result.current.machines).toHaveLength(1);
  });

  it("deletes a machine when confirmed and at least one remains", async () => {
    const dialog = makeDialog();
    dialog.openPrompt.mockResolvedValue("2台目");
    dialog.openConfirm.mockResolvedValue(true);
    const { result } = renderHook(() => useMachinesStore({ dialog }));

    await act(async () => {
      await result.current.addMachine();
    });
    const firstMachineId = result.current.machines[0].id;

    await act(async () => {
      await result.current.deleteMachine(firstMachineId);
    });

    expect(result.current.machines).toHaveLength(machineList.length);
    expect(result.current.machines.some((m) => m.id === firstMachineId)).toBe(false);
  });

  it("switches currentMachineId to a remaining machine after deleting the current one", async () => {
    const dialog = makeDialog();
    dialog.openConfirm.mockResolvedValue(true);
    const { result } = renderHook(() => useMachinesStore({ dialog }));
    const currentMachineId = result.current.currentMachineId;

    await act(async () => {
      await result.current.deleteMachine(currentMachineId);
    });

    expect(result.current.currentMachineId).not.toBe(currentMachineId);
    expect(result.current.machines.some((m) => m.id === result.current.currentMachineId)).toBe(
      true,
    );
    expect(result.current.currentMachine.id).toBe(result.current.currentMachineId);
  });

  it("deletes multiple machines at once when confirmed", async () => {
    const dialog = makeDialog();
    dialog.openConfirm.mockResolvedValue(true);
    const { result } = renderHook(() => useMachinesStore({ dialog }));
    const [id1, id2] = [result.current.machines[0].id, result.current.machines[1].id];

    await act(async () => {
      await result.current.deleteMachines([id1, id2]);
    });

    expect(result.current.machines).toHaveLength(machineList.length - 2);
    expect(result.current.machines.some((m) => m.id === id1)).toBe(false);
    expect(result.current.machines.some((m) => m.id === id2)).toBe(false);
  });

  it("does not delete anything when the bulk-delete confirmation is cancelled", async () => {
    const dialog = makeDialog();
    dialog.openConfirm.mockResolvedValue(false);
    const { result } = renderHook(() => useMachinesStore({ dialog }));
    const id1 = result.current.machines[0].id;

    await act(async () => {
      await result.current.deleteMachines([id1]);
    });

    expect(result.current.machines).toHaveLength(machineList.length);
  });

  it("refuses to bulk-delete when it would remove every machine", async () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useMachinesStore({ dialog }));
    const allIds = result.current.machines.map((m) => m.id);

    await act(async () => {
      await result.current.deleteMachines(allIds);
    });

    expect(dialog.openAlert).toHaveBeenCalledTimes(1);
    expect(dialog.openConfirm).not.toHaveBeenCalled();
    expect(result.current.machines).toHaveLength(machineList.length);
  });

  it("notifies onMachineDeleted for each machine removed in a bulk delete", async () => {
    const dialog = makeDialog();
    dialog.openConfirm.mockResolvedValue(true);
    const onMachineDeleted = vi.fn();
    const { result } = renderHook(() => useMachinesStore({ dialog, onMachineDeleted }));
    const [id1, id2] = [result.current.machines[0].id, result.current.machines[1].id];

    await act(async () => {
      await result.current.deleteMachines([id1, id2]);
    });

    expect(onMachineDeleted).toHaveBeenCalledWith(id1);
    expect(onMachineDeleted).toHaveBeenCalledWith(id2);
    expect(onMachineDeleted).toHaveBeenCalledTimes(2);
  });

  it("notifies onMachineDeleted after a successful delete", async () => {
    const dialog = makeDialog();
    dialog.openPrompt.mockResolvedValue("2台目");
    dialog.openConfirm.mockResolvedValue(true);
    const onMachineDeleted = vi.fn();
    const { result } = renderHook(() => useMachinesStore({ dialog, onMachineDeleted }));

    await act(async () => {
      await result.current.addMachine();
    });
    const firstMachineId = result.current.machines[0].id;

    await act(async () => {
      await result.current.deleteMachine(firstMachineId);
    });

    expect(onMachineDeleted).toHaveBeenCalledWith(firstMachineId);
  });

  it("adds and renames an event button on the current machine", async () => {
    const dialog = makeDialog();
    dialog.openPrompt.mockResolvedValueOnce("強チェリー");
    const { result } = renderHook(() => useMachinesStore({ dialog }));

    await act(async () => {
      await result.current.addEventButton();
    });
    expect(result.current.currentMachine.buttons).toHaveLength(1);
    const buttonId = result.current.currentMachine.buttons[0].id;

    dialog.openPrompt.mockResolvedValueOnce("弱チェリー");
    await act(async () => {
      await result.current.renameEventButton(buttonId);
    });
    expect(result.current.currentMachine.buttons[0].name).toBe("弱チェリー");
  });

  it("deletes an event button and notifies onEventButtonDeleted", async () => {
    const dialog = makeDialog();
    dialog.openPrompt.mockResolvedValueOnce("強チェリー");
    const onEventButtonDeleted = vi.fn();
    const { result } = renderHook(() => useMachinesStore({ dialog, onEventButtonDeleted }));

    await act(async () => {
      await result.current.addEventButton();
    });
    const buttonId = result.current.currentMachine.buttons[0].id;
    const machineId = result.current.currentMachineId;

    dialog.openConfirm.mockResolvedValueOnce(true);
    await act(async () => {
      await result.current.deleteEventButton(buttonId);
    });

    expect(result.current.currentMachine.buttons).toHaveLength(0);
    expect(onEventButtonDeleted).toHaveBeenCalledWith(machineId, buttonId);
  });

  it("resets machines back to the default list and selects the first one", async () => {
    const dialog = makeDialog();
    dialog.openPrompt.mockResolvedValue("2台目");
    const { result } = renderHook(() => useMachinesStore({ dialog }));

    await act(async () => {
      await result.current.addMachine();
    });
    expect(result.current.machines).toHaveLength(machineList.length + 1);

    act(() => {
      result.current.resetMachines();
    });

    expect(result.current.machines).toHaveLength(machineList.length);
    expect(result.current.machines[0].name).toBe(machineList[0]);
    expect(result.current.currentMachineId).toBe(result.current.machines[0].id);
  });
});
