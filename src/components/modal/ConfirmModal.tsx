import { useEffect } from "react";

type ConfirmModalProps = {
  open: boolean;
  title: string;
  message: string;
  danger?: boolean;
  hideCancel?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  open,
  title,
  message,
  danger = false,
  hideCancel = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click-to-dismiss is a mouse-only convenience; Escape (handled above) covers keyboard dismissal.
    <div className="app-modal-overlay" onClick={onCancel}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: stopPropagation guard only, not an interactive control. */}
      <div
        className="app-modal"
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="app-modal-title">{title}</h2>
        <p className="app-modal-message">{message}</p>
        <div className="app-modal-actions">
          {!hideCancel && (
            <button type="button" className="app-modal-btn" onClick={onCancel}>
              キャンセル
            </button>
          )}
          <button
            type="button"
            className={`app-modal-btn app-modal-btn-primary${danger ? " app-modal-btn-danger" : ""}`}
            onClick={onConfirm}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
