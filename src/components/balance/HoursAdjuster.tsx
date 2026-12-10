import { useState } from "react";
import { formatHours } from "../../lib/format";

const STEPS = [
  { hours: 0.25, label: "15分" },
  { hours: 0.5, label: "30分" },
  { hours: 1, label: "1時間" },
];

type HoursAdjusterProps = {
  totalHours: number;
  onAdjust: (delta: number) => void;
};

// カレンダー下の累計稼働の増減ボタン。増減幅は15分/30分/1時間から選ぶ(既定30分)
export function HoursAdjuster({ totalHours, onAdjust }: HoursAdjusterProps) {
  const [step, setStep] = useState(0.5);

  return (
    <div className="hours-adjuster">
      <div className="hours-adjuster-main">
        <button
          type="button"
          className="hours-adjust-btn"
          aria-label="稼働を減らす"
          disabled={totalHours <= 0}
          onClick={() => onAdjust(-step)}
        >
          −
        </button>
        <div className="hours-adjuster-value">
          <span className="hours-adjuster-label">稼働</span>
          <span className="hours-adjuster-num">{formatHours(totalHours)}</span>
        </div>
        <button
          type="button"
          className="hours-adjust-btn"
          aria-label="稼働を増やす"
          onClick={() => onAdjust(step)}
        >
          ＋
        </button>
      </div>
      <div className="hours-step-toggle">
        {STEPS.map((s) => (
          <button
            key={s.hours}
            type="button"
            className={`hours-step-btn${step === s.hours ? " active" : ""}`}
            aria-pressed={step === s.hours}
            onClick={() => setStep(s.hours)}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
