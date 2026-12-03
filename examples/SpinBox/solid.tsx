import { SpinBox } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", gap: "16px", "align-items": "flex-start" }}>
      <div style={{ display: "grid", gap: "12px", width: "140px" }}>
        <SpinBox label="Copies" value={3} min={1} max={20} />
        <SpinBox label="Line height" value={1.5} min={1} max={3} step={0.1} decimals={1} suffix=" em" />
        <SpinBox label="Auto-save" value={0} max={60} step={5} suffix=" min" specialValueText="Never" caption="How often drafts save." />
      </div>
      {/* In a touch scope it is a stepper. */}
      <div data-density="touch">
        <SpinBox label="Guests" value={2} min={1} max={12} onChange={(v) => console.log(v)} />
      </div>
    </div>
  );
}
