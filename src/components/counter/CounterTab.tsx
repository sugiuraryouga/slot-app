import type { Machine, SessionSlice } from "../../types/domain";
import { MachineBar } from "../common/MachineBar";
import { SlolabLink } from "../common/SlolabLink";
import { EventGrid } from "./EventGrid";
import { RotationInput } from "./RotationInput";
import { UndoBar } from "./UndoBar";

type CounterTabProps = {
  machines: Machine[];
  currentMachine: Machine;
  currentMachineId: string;
  onSelectMachine: (id: string) => void;
  onAddMachine: () => void;
  onAddEventButton: () => void;
  onRenameEventButton: (id: string) => void;
  onDeleteEventButton: (id: string) => void;
  session: SessionSlice;
  onRotationChange: (value: string) => void;
  onIncrement: (buttonId: string) => void;
  onDecrement: (buttonId: string) => void;
  onResetAll: () => void;
  undoTarget: { name: string; count: number } | null;
  onUndo: () => void;
};

export function CounterTab({
  machines,
  currentMachine,
  currentMachineId,
  onSelectMachine,
  onAddMachine,
  onAddEventButton,
  onRenameEventButton,
  onDeleteEventButton,
  session,
  onRotationChange,
  onIncrement,
  onDecrement,
  onResetAll,
  undoTarget,
  onUndo,
}: CounterTabProps) {
  return (
    <section className="tab-panel active">
      <MachineBar
        machines={machines}
        currentMachineId={currentMachineId}
        onSelect={onSelectMachine}
        onAdd={onAddMachine}
      />
      <div className="slolab-link-row">
        <SlolabLink variant="text" machineName={currentMachine.name} />
      </div>
      <RotationInput value={session.rotation} onChange={onRotationChange} />
      <EventGrid
        buttons={currentMachine.buttons}
        counts={session.events}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onRename={onRenameEventButton}
        onDelete={onDeleteEventButton}
      />
      {currentMachine.buttons.length > 0 && <UndoBar target={undoTarget} onUndo={onUndo} />}
      <button type="button" className="add-event-btn" onClick={onAddEventButton}>
        ＋ カウントボタンを追加
      </button>
      <button type="button" className="reset-all-btn" onClick={onResetAll}>
        全リセット
      </button>
    </section>
  );
}
