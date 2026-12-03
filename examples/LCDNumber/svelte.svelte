<script lang="ts">
  import { LCDNumber } from "$lib/purrimer";
</script>

<div style="display: grid; gap: 12px; justify-items: start">
  <LCDNumber value="12:45" digitCount={4} ariaLabel="Time" />
  <LCDNumber value={255} mode="hex" digitCount={4} segmentStyle="outline" ariaLabel="Register" />
  <LCDNumber value={-42.5} digitCount={5} segmentStyle="flat" height={32} ariaLabel="Offset" />
</div>
