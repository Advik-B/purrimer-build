import { StatWidget } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "16px 22px", width: "338px" }}>
      <StatWidget title="Reviews" icon="git-pull-request" label="Waiting on you" value="3" caption="Oldest: 2 hours" href="#reviews" />
      <StatWidget tone="accent" title="Focus" icon="clock" label="Today" value="4.5" unit="h" delta={{ value: "40 min", trend: "up" }} href="#focus" />
      <StatWidget
        size="medium"
        title="Build time"
        icon="terminal"
        label="Median this week"
        value="48"
        unit="s"
        delta={{ value: "12%", trend: "down", tone: "success" }}
        sparkline={[72, 68, 70, 61, 58, 55, 52, 50, 49, 48]}
        href="#builds"
      />
    </div>
  );
}
