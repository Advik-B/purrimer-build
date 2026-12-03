import { ToolButton } from "~/purrimer";

const share = [{ label: "Copy link" }, { label: "Email" }, { label: "Export as PDF" }];
const insert = [{ label: "Table" }, { label: "Image" }, { label: "Link" }];
const paste = [
  { label: "Paste", trailingText: "Ctrl+V" },
  { label: "Paste as plain text", trailingText: "Ctrl+Shift+V" },
  { label: "Paste from history" },
];

export default function Example() {
  return (
    <div style={{ display: "grid", gap: "12px", "justify-items": "start" }}>
      <div style={{ display: "flex", gap: "4px" }}>
        <ToolButton label="Save" icon="download" buttonStyle="textUnderIcon" onClick={() => console.log("saved")} />
        <ToolButton label="Share" icon="upload" buttonStyle="textUnderIcon" menu={share} popupMode="delayed" />
        <ToolButton label="Image" icon="image" buttonStyle="textUnderIcon" disabled />
      </div>
      <div style={{ display: "flex", gap: "4px" }}>
        <ToolButton label="Bold" icon="bold" checkable checked />
        <ToolButton label="Italic" icon="italic" checkable />
        <ToolButton label="Code" icon="code" checkable />
        <ToolButton label="Back" arrow="left" />
        <ToolButton label="Forward" arrow="right" />
        <ToolButton label="Insert" icon="plus" buttonStyle="textBesideIcon" autoRaise={false} menu={insert} popupMode="instant" />
      </div>
      <ToolButton
        label="Paste"
        icon="paste"
        buttonStyle="textBesideIcon"
        menu={paste}
        open
        onMenuSelect={(item) => console.log("picked", item.label)}
      />
    </div>
  );
}
