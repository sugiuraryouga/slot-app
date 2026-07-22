import { useEffect, useRef, useState } from "react";

type PromptModalProps = {
  open: boolean;
  title: string;
  initialValue?: string;
  placeholder?: string;
  onSubmit: (value: string) => void;
  onCancel: () => void;
};

export function PromptModal({
  open,
  title,
  initialValue = "",
  placeholder,
  onSubmit,
  onCancel,
}: PromptModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: initialValue should only reseed the field when the dialog opens, not on every keystroke change to the prop.
  useEffect(() => {
    if (!open) return;
    setValue(initialValue);
    setError(null);
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed === "") {
      setError("名前を空にはできません");
      return;
    }
    onSubmit(trimmed);
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click-to-dismiss is a mouse-only convenience; Escape (handled above) covers keyboard dismissal.
    <div className="app-modal-overlay" onClick={onCancel}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: stopPropagation guard only, not an interactive control. */}
      <div
        className="app-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <form className="app-modal-form" onSubmit={handleSubmit}>
          <h2 className="app-modal-title">{title}</h2>
          <input
            ref={inputRef}
            className="app-modal-input"
            type="text"
            value={value}
            placeholder={placeholder}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
          />
          {error && <p className="app-modal-error">{error}</p>}
          <div className="app-modal-actions">
            <button type="button" className="app-modal-btn" onClick={onCancel}>
              キャンセル
            </button>
            <button type="submit" className="app-modal-btn app-modal-btn-primary">
              OK
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
