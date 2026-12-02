import { Widget } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "16px 22px", width: "338px" }}>
      <Widget title="Next up" icon="calendar" href="#agenda">
        <span class="text-title-small pm-widget__push">Design review</span>
        <span class="pm-widget__muted">14:30 · Room 2</span>
      </Widget>
      <Widget tone="tinted" title="Streak" icon="star" href="#streak">
        <span class="text-title-small pm-widget__push">Nine days</span>
        <span class="pm-widget__muted">Keep it going tonight.</span>
      </Widget>
      <Widget size="medium" title="Purrimer" icon="repo" headerTrailing="Updated 9:41" href="#reviews">
        <span class="text-title-small pm-widget__push">3 reviews wait on you</span>
        <span class="pm-widget__muted">The oldest has waited two hours.</span>
      </Widget>
    </div>
  );
}
