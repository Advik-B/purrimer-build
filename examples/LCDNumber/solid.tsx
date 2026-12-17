import { LCDNumber } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", gap: "16px", "align-items": "center" }}>
      <LCDNumber value={1234} digitCount={4} label="Count" />
      <LCDNumber value={255} digitCount={4} mode="hex" label="Level" />
    </div>
  );
}
