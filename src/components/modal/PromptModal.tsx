import { useEffect, useRef, useState } from "react";
import { useImeSafeQuery } from "../../hooks/useImeSafeQuery";
import { suggestSlolabNames } from "../../lib/slolab";

type PromptModalProps = {
  open: boolean;
  title: string;
  initialValue?: string;
  placeholder?: string;
  // trueのとき、入力に応じてすろらぼの公式機種名を候補表示する
  suggest?: boolean;
  onSubmit: (value: string) => void;
  onCancel: () => void;
};

export function PromptModal({
  open,
  title,
  initialValue = "",
  placeholder,
  suggest = false,
  onSubmit,
  onCancel,
}: PromptModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [plainValue, setPlainValue] = useState(initialValue);
  // 候補表示時の入力状態。日本語変換中はqueryを更新しないので、候補一覧も変換確定まで描き直さない
  const { query, inputProps: imeInputProps, reset } = useImeSafeQuery();
  // 変換中にエラー表示を消すと再描画で変換が乱れるため、エラーの解除は確定後に行う
  const composingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const value = suggest ? imeInputProps.value : plainValue;

  // biome-ignore lint/correctness/useExhaustiveDependencies: initialValue should only reseed the field when the dialog opens, not on every keystroke change to the prop.
  useEffect(() => {
    if (!open) return;
    setPlainValue(initialValue);
    reset(initialValue);
    composingRef.current = false;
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

  // 生のvalueではなくIME確定済みのqueryから候補を出す(変換中の再描画でiOSの変換候補が消えるのを防ぐ)
  const suggestions = suggest ? suggestSlolabNames(query) : [];
  // 比較も生のvalueではなくqueryで行う(変換中に一覧の表示/非表示が切り替わらないように)
  const showSuggestions =
    suggestions.length > 0 && !(suggestions.length === 1 && suggestions[0] === query);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed === "") {
      setError("名前を空にはできません");
      return;
    }
    onSubmit(trimmed);
  }

  function handlePickSuggestion(name: string) {
    reset(name);
    composingRef.current = false;
    setError(null);
    inputRef.current?.focus();
  }

  const inputProps = suggest
    ? {
        ...imeInputProps,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
          imeInputProps.onChange(e);
          if (error && !composingRef.current) setError(null);
        },
        onCompositionStart: () => {
          composingRef.current = true;
          imeInputProps.onCompositionStart();
        },
        onCompositionEnd: (e: React.CompositionEvent<HTMLInputElement>) => {
          composingRef.current = false;
          imeInputProps.onCompositionEnd(e);
          if (error) setError(null);
        },
      }
    : {
        value: plainValue,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
          setPlainValue(e.target.value);
          if (error) setError(null);
        },
      };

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
            placeholder={placeholder}
            {...inputProps}
          />
          {error && <p className="app-modal-error">{error}</p>}
          {showSuggestions && (
            <ul className="prompt-suggest-list" aria-label="すろらぼの機種名候補">
              {suggestions.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    className="prompt-suggest-item"
                    // 押下時に入力欄からフォーカスが外れると、iOSでキーボードが閉じてレイアウトがずれタップが取りこぼされるため既定動作を止める
                    onPointerDown={(e) => e.preventDefault()}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handlePickSuggestion(name)}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          )}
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
