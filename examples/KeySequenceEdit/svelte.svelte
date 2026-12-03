<script lang="ts">
  import { KeySequenceEdit } from "$lib/purrimer";

  let palette = $state("Ctrl+Shift+P");
</script>

<div style="display: grid; gap: 12px">
  <KeySequenceEdit label="Command palette" bind:value={palette} />
  <KeySequenceEdit label="Save all" value="Ctrl+K, Ctrl+S" caption="Press up to four keys in a row." />
  <KeySequenceEdit label="Toggle sidebar" onchange={(v) => console.log(v)} />
</div>
