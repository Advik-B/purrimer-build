import { Dial } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", gap: "24px", "align-items": "center", padding: "8px" }}>
      <Dial label="Volume" defaultValue={40} max={100} notchesVisible />
      <Dial label="Gain" defaultValue={70} max={100} size={80} />
    </div>
  );
}
