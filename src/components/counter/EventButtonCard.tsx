import { useTapOrLongPress } from "../../hooks/useTapOrLongPress";

type EventButtonCardProps = {
  id: string;
  name: string;
  count: number;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRename: (id: string) => void;
  onDelete: (id: string) => void;
};

export function EventButtonCard({
  id,
  name,
  count,
  onIncrement,
  onDecrement,
  onRename,
  onDelete,
}: EventButtonCardProps) {
  const pressHandlers = useTapOrLongPress({
    onTap: () => onIncrement(id),
    onLongPress: () => onDecrement(id),
  });

  return (
    <div
      className="event-btn"
      onContextMenu={(e) => e.preventDefault()}
      {...pressHandlers}
    >
      <div className="ev-actions">
        <button
          type="button"
          className="ev-edit"
          aria-label={`${name}の名称を変更`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onRename(id);
          }}
        >
          ✎
        </button>
        <button
          type="button"
          className="ev-edit"
          aria-label={`${name}を削除`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(id);
          }}
        >
          ×
        </button>
      </div>
      <div className="ev-name">{name}</div>
      <div className="ev-count">{count}</div>
    </div>
  );
}
