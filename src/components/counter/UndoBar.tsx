type UndoBarProps = {
  // 直前に+1したボタン。戻せる操作がなければnull
  target: { name: string; count: number } | null;
  onUndo: () => void;
};

// カウントボタン群の下に置く「直前の1回を戻す」欄。押し間違えた項目を覚えていなくても戻せる
export function UndoBar({ target, onUndo }: UndoBarProps) {
  return (
    <div className="undo-bar">
      <div className="undo-bar-text" aria-live="polite">
        {target ? (
          <>
            <span className="undo-bar-label">直前</span>
            <span className="undo-bar-name">{`${target.name}　${target.count}回`}</span>
          </>
        ) : (
          <span className="undo-bar-label">戻せる操作はありません</span>
        )}
      </div>
      <button type="button" className="undo-btn" disabled={!target} onClick={onUndo}>
        直前の1回を戻す
      </button>
    </div>
  );
}
