<script lang="ts">
  import { ToolBar } from "$lib/purrimer";
</script>

<ToolBar label="Formatting" movable floating items={[
  { label: "Undo", icon: "undo" },
  { label: "Redo", icon: "redo" },
  { separator: true },
  { label: "Bold", icon: "bold", checkable: true, checked: true },
  { label: "Italic", icon: "italic", checkable: true },
  { label: "Code", icon: "code" },
  { label: "Link", icon: "link" },
  { separator: true },
  { label: "Comment", icon: "comment", buttonStyle: "textBesideIcon" },
]} />
