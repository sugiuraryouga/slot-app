import type { MachineButton } from "../../types/domain";
import { EventButtonCard } from "./EventButtonCard";

type EventGridProps = {
  buttons: MachineButton[];
  counts: Record<string, number>;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRename: (id: string) => void;
  onDelete: (id: string) => void;
};

export function EventGrid({
  buttons,
  counts,
  onIncrement,
  onDecrement,
  onRename,
  onDelete,
}: EventGridProps) {
  if (buttons.length === 0) {
    return (
      <p className="empty-hint">
        「＋ カウントボタンを追加」から強チェリーなどのボタンを作成できます
      </p>
    );
  }

  return (
    <div className="event-grid">
      {buttons.map((btn) => (
        <EventButtonCard
          key={btn.id}
          id={btn.id}
          name={btn.name}
          count={counts[btn.id] ?? 0}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
