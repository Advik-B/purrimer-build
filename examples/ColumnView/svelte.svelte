<script lang="ts">
  import { ColumnView } from "$lib/purrimer";

  let path = $state(["src", "components", "button"]);
</script>

<div style="width: 648px">
  <ColumnView label="Project" height={168} columnWidth={160} bind:path nodes={[
    { id: "src", label: "src", icon: "file-directory", children: [
      { id: "components", label: "components", icon: "file-directory", children: [
        { id: "button", label: "Button.svelte", icon: "file-code", columns: ["Svelte component", "4 KB"] },
        { id: "dial", label: "Dial.svelte", icon: "file-code" },
      ] },
      { id: "index", label: "index.ts", icon: "file-code" },
    ] },
    { id: "docs", label: "docs", icon: "file-directory", children: [{ label: "guide.md", icon: "file" }] },
    { id: "readme", label: "README.md", icon: "file" },
  ]} />
</div>
