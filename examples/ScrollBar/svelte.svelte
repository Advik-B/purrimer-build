<script lang="ts">
  import { ScrollBar } from "$lib/purrimer";
</script>

<div style="display: flex; align-items: flex-start; gap: 24px">
  <ScrollBar label="Canvas, vertical" value={30} />
  <div style="display: grid; gap: 16px">
    <ScrollBar label="Timeline" orientation="horizontal" length={240} max={100} pageStep={50} value={50} />
    <ScrollBar label="Zoom" orientation="horizontal" length={240} arrows={false} />
  </div>
</div>
