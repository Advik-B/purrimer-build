import { Dial } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", gap: "32px", "align-items": "flex-start" }}>
      <Dial label="Volume" value={62} max={100} notchesVisible />
      <Dial label="Hue" value={210} max={359} wrapping onChange={(v) => console.log(v)} />
      <Dial label="Gain" value={40} size={48} disabled />
    </div>
  );
}
