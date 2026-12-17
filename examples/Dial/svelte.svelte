<script lang="ts">
  import { Dial } from "$lib/purrimer";
</script>

<div style="display: flex; gap: 24px; align-items: center; padding: 8px">
  <Dial label="Volume" value={40} max={100} notchesVisible />
  <Dial label="Gain" value={70} max={100} size={80} />
</div>
