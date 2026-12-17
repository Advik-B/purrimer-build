import { StatusBar } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ width: "440px", border: "1px solid var(--borderColor-default)", "border-radius": "6px", overflow: "hidden" }}>
      <StatusBar message="Saved 2 minutes ago" sizeGrip onResize={() => {}} permanent={<><span>Ln 12, Col 4</span><span>UTF-8</span></>}>
        <span>3 warnings</span>
      </StatusBar>
    </div>
  );
}
