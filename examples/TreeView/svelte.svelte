<script lang="ts">
  import { TreeView } from "$lib/purrimer";

  let expanded = $state(["src"]);
  let selected = $state("index");
</script>

<div style="width: 328px">
  <TreeView label="Project" height={188} bind:expanded bind:selected
    columns={[{ label: "Name" }, { label: "Size", width: 72, align: "right" }]}
    nodes={[
      { id: "src", label: "src", icon: "file-directory", openIcon: "file-directory-open-fill", children: [
        { id: "components", label: "components", icon: "file-directory", children: [{ label: "Button.svelte", icon: "file-code" }] },
        { id: "index", label: "index.ts", icon: "file-code", columns: ["2 KB"] },
        { id: "theme", label: "theme.ts", icon: "file-code", columns: ["6 KB"] },
      ] },
      { id: "readme", label: "README.md", icon: "file", columns: ["4 KB"] },
    ]} />
</div>
