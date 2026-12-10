import { useEffect, useRef, useState } from "react";
import { useImeSafeQuery } from "../../hooks/useImeSafeQuery";
import type { Machine } from "../../types/domain";

type MachineSelectProps = {
  machines: Machine[];
  value: string;
  onChange: (machineId: string) => void;
  id?: string;
};

export function MachineSelect({ machines, value, onChange, id }: MachineSelectProps) {
  const [open, setOpen] = useState(false);
  const { query, inputProps, reset } = useImeSafeQuery();
  const inputRef = useRef<HTMLInputElement>(null);

  const current = machines.find((m) => m.id === value);
  const trimmedQuery = query.trim();
  const filtered = trimmedQuery ? machines.filter((m) => m.name.includes(trimmedQuery)) : machines;

  useEffect(() => {
    if (!open) return;
    reset();
    inputRef.current?.focus();
  }, [open, reset]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function handleSelect(machineId: string) {
    onChange(machineId);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        id={id}
        className="machine-select-trigger"
        aria-label="機種"
        onClick={() => setOpen(true)}
      >
        {current?.name ?? ""}
      </button>
      {open && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click-to-dismiss is a mouse-only convenience; Escape (handled above) covers keyboard dismissal.
        <div className="app-modal-overlay" onClick={() => setOpen(false)}>
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: stopPropagation guard only, not an interactive control. */}
          <div
            className="app-modal machine-select-panel"
            role="dialog"
            aria-modal="true"
            aria-label="機種を選択"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              ref={inputRef}
              className="app-modal-input machine-select-search"
              type="text"
              placeholder="機種名で検索"
              {...inputProps}
            />
            <ul className="machine-select-list">
              {filtered.length === 0 && (
                <li className="machine-select-empty">該当する機種がありません</li>
              )}
              {filtered.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    className={`machine-select-item${m.id === value ? " active" : ""}`}
                    onClick={() => handleSelect(m.id)}
                  >
                    {m.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
