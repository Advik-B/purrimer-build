import { SpinBox } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: "16px", width: "200px" }}>
      <SpinBox label="Copies" defaultValue={3} min={1} max={20} />
      <SpinBox label="Snooze" defaultValue={15} max={60} step={5} suffix=" min" specialValueText="Never" />
    </div>
  );
}
