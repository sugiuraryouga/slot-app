type RotationInputProps = {
  value: string;
  onChange: (value: string) => void;
};

export function RotationInput({ value, onChange }: RotationInputProps) {
  return (
    <div className="rotation-row">
      <label htmlFor="rotationInput">回転数</label>
      <input
        id="rotationInput"
        type="number"
        inputMode="numeric"
        pattern="[0-9]*"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
