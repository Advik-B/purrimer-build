import { ProgressWidget } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "16px 22px", width: "338px" }}>
      <ProgressWidget title="Backup" icon="database" value={64} label="Photos" href="#backup" />
      <ProgressWidget tone="accent" title="Reading" icon="repo" value={182} max={240} valueText="76%" label="58 pages left" href="#reading" />
      <ProgressWidget
        size="medium"
        title="Release 2.4"
        icon="package"
        value={7}
        max={9}
        valueText="7/9"
        label="Tasks done"
        caption="Two reviews left before Friday."
        href="#release"
      />
      <ProgressWidget
        size="medium"
        display="bar"
        title="Storage"
        icon="database"
        value={38}
        max={50}
        valueText="38 GB"
        label="of 50 GB used"
        caption="Photos take the most space."
        href="#storage"
      />
    </div>
  );
}
