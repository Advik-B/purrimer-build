import { CalendarWidget } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", gap: "16px", "align-items": "flex-start" }}>
      <CalendarWidget value="2026-10-29" today="2026-10-27" />
      <CalendarWidget value="2026-11-12" today="2026-10-27" min="2026-11-04" max="2026-11-24" firstDayOfWeek={0} showWeekNumbers gridVisible onChange={(d) => console.log(d)} />
    </div>
  );
}
