<script lang="ts">
  import { UndoView } from "$lib/purrimer";

  let index = $state(3);
</script>

<div style="width: 268px">
  <UndoView height={188} bind:index cleanIndex={2} commands={["Add button", "Move button", "Rename to Save", "Change colour"]} />
</div>
