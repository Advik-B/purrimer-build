<script lang="ts">
  import { SpinBox } from "$lib/purrimer";
</script>

<div style="display: grid; gap: 16px; width: 200px">
  <SpinBox label="Copies" value={3} min={1} max={20} />
  <SpinBox label="Snooze" value={15} max={60} step={5} suffix=" min" specialValueText="Never" />
</div>
