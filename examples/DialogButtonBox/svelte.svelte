<script lang="ts">
  import { DialogButtonBox } from "$lib/purrimer";
</script>

<div style="display: grid; gap: 16px">
  <DialogButtonBox buttons={["ok", "cancel"]} onaccepted={() => console.log("accepted")} />
  <DialogButtonBox buttons={["ok", "apply", "reset", "help"]} />
  <DialogButtonBox buttons={["save", "discard", "cancel"]} onclicked={(name, role) => console.log(name, role)} />
  <!-- In a touch scope the same buttons stack full width, the accepting one last. -->
  <div data-density="touch">
    <DialogButtonBox buttons={["save", "discard", "cancel"]} />
  </div>
</div>
