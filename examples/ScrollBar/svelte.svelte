<script lang="ts">
  import { ScrollBar } from "$lib/purrimer";

  let top = $state(30);
</script>

<div style="display: flex; gap: 24px; align-items: flex-start">
  <ScrollBar bind:value={top} max={99} pageStep={25} ariaLabel="Scroll the canvas" ariaControls="canvas" />
  <div style="display: grid; gap: 16px">
    <ScrollBar orientation="horizontal" length={200} value={60} pageStep={40} ariaLabel="Scroll the timeline" />
    <ScrollBar orientation="horizontal" length={200} arrows={false} pageStep={10} ariaLabel="Zoom" />
    <ScrollBar orientation="horizontal" length={200} value={40} disabled ariaLabel="Scroll the preview" />
  </div>
</div>
