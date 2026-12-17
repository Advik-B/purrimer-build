import { createSignal } from "solid-js";
import { SizeGrip } from "~/purrimer";

export default function Example() {
  const [size, setSize] = createSignal({ width: 240, height: 96 });
  let from = size();
  return (
    <div style={{ position: "relative", width: `${size().width}px`, height: `${size().height}px`, border: "1px solid var(--borderColor-default)", "border-radius": "6px", background: "var(--bgColor-muted)" }}>
      <span style={{ position: "absolute", right: "2px", bottom: "2px", display: "flex" }}>
        <SizeGrip
          label="Resize panel"
          onResizeStart={() => (from = size())}
          onResize={(dx, dy) => setSize({ width: Math.max(120, from.width + dx), height: Math.max(64, from.height + dy) })}
        />
      </span>
    </div>
  );
}
