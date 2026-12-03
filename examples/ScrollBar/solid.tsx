import { ScrollBar } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", gap: "24px", "align-items": "flex-start" }}>
      <ScrollBar value={30} max={99} pageStep={25} ariaLabel="Scroll the canvas" ariaControls="canvas" onChange={(v) => console.log(v)} />
      <div style={{ display: "grid", gap: "16px" }}>
        <ScrollBar orientation="horizontal" length={200} value={60} pageStep={40} ariaLabel="Scroll the timeline" />
        <ScrollBar orientation="horizontal" length={200} arrows={false} pageStep={10} ariaLabel="Zoom" />
        <ScrollBar orientation="horizontal" length={200} value={40} disabled ariaLabel="Scroll the preview" />
      </div>
    </div>
  );
}
