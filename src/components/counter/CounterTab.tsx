import type { Machine, SessionSlice } from "../../types/domain";
import { MachineBar } from "../common/MachineBar";
import { EventGrid } from "./EventGrid";
import { RotationInput } from "./RotationInput";

type CounterTabProps = {
  machines: Machine[];
  currentMachine: Machine;
  currentMachineId: string;
  onSelectMachine: (id: string) => void;
  onAddMachine: () => void;
  onRenameMachine: (id: string) => void;
  onDeleteMachine: (id: string) => void;
  onAddEventButton: () => void;
  onRenameEventButton: (id: string) => void;
  onDeleteEventButton: (id: string) => void;
  session: SessionSlice;
  onRotationChange: (value: string) => void;
  onIncrement: (buttonId: string) => void;
  onDecrement: (buttonId: string) => void;
  onResetAll: () => void;
};

export function CounterTab({
  machines,
  currentMachine,
  currentMachineId,
  onSelectMachine,
  onAddMachine,
  onRenameMachine,
  onDeleteMachine,
  onAddEventButton,
  onRenameEventButton,
  onDeleteEventButton,
  session,
  onRotationChange,
  onIncrement,
  onDecrement,
  onResetAll,
}: CounterTabProps) {
  return (
    <section className="tab-panel active">
      <MachineBar
        machines={machines}
        currentMachineId={currentMachineId}
        onSelect={onSelectMachine}
        onAdd={onAddMachine}
        onRename={onRenameMachine}
        onDelete={onDeleteMachine}
      />
      <RotationInput value={session.rotation} onChange={onRotationChange} />
      <EventGrid
        buttons={currentMachine.buttons}
        counts={session.events}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onRename={onRenameEventButton}
        onDelete={onDeleteEventButton}
      />
      <button type="button" className="add-event-btn" onClick={onAddEventButton}>
        ＋ カウントボタンを追加
      </button>
      <button type="button" className="reset-all-btn" onClick={onResetAll}>
        全リセット
      </button>
    </section>
  );
}
