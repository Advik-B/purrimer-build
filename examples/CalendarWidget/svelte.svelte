<script lang="ts">
  import { CalendarWidget } from "$lib/purrimer";

  let day = $state<Date | string | null>("2026-10-29");
</script>

<div style="display: flex; gap: 16px; align-items: flex-start">
  <CalendarWidget bind:value={day} today="2026-10-27" />
  <CalendarWidget value="2026-11-12" today="2026-10-27" min="2026-11-04" max="2026-11-24" firstDayOfWeek={0} showWeekNumbers gridVisible onchange={(d) => console.log(d)} />
</div>
