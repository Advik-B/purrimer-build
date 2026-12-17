<script lang="ts">
  import { ToolBox } from "$lib/purrimer";

  const pages = ["Background, Cat, Shadow", "12 images, 4 icons", "Last saved 2 minutes ago"];
</script>

<ToolBox items={[
  { label: "Layers", icon: "stack", count: 3 },
  { label: "Assets", icon: "image" },
  { label: "History", icon: "history" },
]}>
  {#snippet page(i)}{pages[i]}{/snippet}
</ToolBox>
