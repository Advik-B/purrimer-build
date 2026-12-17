import { Frame } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "12px" }}>
      <Frame shadow="raised">Raised panel</Frame>
      <Frame shape="hLine" />
      <Frame shape="panel" shadow="sunken">Sunken well</Frame>
    </div>
  );
}
