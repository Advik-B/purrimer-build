import { createSignal, For } from "solid-js";
import { RubberBand } from "~/purrimer";

const cats = ["Whiskers", "Mochi", "Biscuit", "Pebble", "Noodle", "Tofu"];

export default function Example() {
  const [picked, setPicked] = createSignal(["whiskers", "mochi", "pebble", "noodle"]);
  return (
    <div style={{ width: "304px" }}>
      <RubberBand height={104} geometry={{ x: 56, y: 24, width: 120, height: 56 }} onSelectionEnd={(_, keys) => setPicked(keys)}>
        <div style={{ display: "grid", "grid-template-columns": "repeat(3, 96px)", gap: "8px" }}>
          <For each={cats}>
            {(cat) => (
              <div
                data-rubber-key={cat.toLowerCase()}
                style={{
                  display: "flex",
                  "align-items": "center",
                  "justify-content": "center",
                  height: "48px",
                  "border-radius": "6px",
                  font: "500 14px/20px var(--font-sans)",
                  color: "var(--fgColor-default)",
                  background: picked().includes(cat.toLowerCase()) ? "var(--bgColor-accent-muted)" : "var(--bgColor-muted)",
                }}
              >
                {cat}
              </div>
            )}
          </For>
        </div>
      </RubberBand>
    </div>
  );
}
