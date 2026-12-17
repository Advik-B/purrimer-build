import { Splitter } from "~/purrimer";

const pane = { padding: "12px", font: "14px/20px var(--font-sans)" };

export default function Example() {
  return (
    <div style={{ height: "168px", border: "1px solid var(--borderColor-default)", "border-radius": "6px", overflow: "hidden" }}>
      <Splitter defaultSizes={[3, 7]}>
        <div style={{ ...pane, color: "var(--fgColor-muted)" }}>Files</div>
        <Splitter orientation="vertical" defaultSizes={[3, 2]}>
          <div style={{ ...pane, color: "var(--fgColor-default)" }}>Editor</div>
          <div style={{ ...pane, color: "var(--fgColor-muted)" }}>Terminal</div>
        </Splitter>
      </Splitter>
    </div>
  );
}
