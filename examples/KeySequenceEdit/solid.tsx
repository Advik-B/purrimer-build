import { KeySequenceEdit } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: "12px" }}>
      <KeySequenceEdit label="Command palette" value="Ctrl+Shift+P" />
      <KeySequenceEdit label="Save all" value="Ctrl+K, Ctrl+S" caption="Press up to four keys in a row." />
      <KeySequenceEdit label="Toggle sidebar" onChange={(v) => console.log(v)} />
    </div>
  );
}
