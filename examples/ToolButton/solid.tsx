import { ToolButton } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", "align-items": "center", gap: "4px" }}>
      <ToolButton label="Bold" icon="bold" checkable checked />
      <ToolButton label="Italic" icon="italic" checkable />
      <ToolButton label="Link" icon="link" />
      <ToolButton label="Paste" icon="paste" buttonStyle="textBesideIcon" hasMenu />
      <ToolButton label="Copy" icon="copy" buttonStyle="textUnderIcon" />
      <ToolButton label="Undo" icon="undo" autoRaise={false} />
      <ToolButton label="Redo" icon="redo" disabled />
    </div>
  );
}
