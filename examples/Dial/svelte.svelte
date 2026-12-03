<script lang="ts">
  import { Dial } from "$lib/purrimer";

  let volume = $state(62);
</script>

<div style="display: flex; gap: 32px; align-items: flex-start">
  <Dial label="Volume" bind:value={volume} max={100} notchesVisible />
  <Dial label="Hue" value={210} max={359} wrapping onchange={(v) => console.log(v)} />
  <Dial label="Gain" value={40} size={48} disabled />
</div>
