<script lang="ts">
  import { ListView } from "$lib/purrimer";

  let selected = $state([0]);
</script>

<div style="width: 308px">
  <ListView label="Files" height={168} bind:selected items={[
    { label: "README.md", icon: "file", trailing: "4 KB" },
    { label: "src", icon: "file-directory", description: "12 files" },
    { label: "tokens.json", icon: "file-code", trailing: "18 KB" },
    { label: "LICENSE", icon: "law", trailing: "1 KB", muted: true },
  ]} />
</div>
