<script lang="ts">
  import { ActionsWidget, type WidgetAction } from "$lib/purrimer";

  const actions: WidgetAction[] = [
    { icon: "plus", label: "New note", onclick: () => console.log("new note") },
    { icon: "search", label: "Search", onclick: () => console.log("search") },
    { icon: "image", label: "Photo", onclick: () => console.log("photo") },
    { icon: "bell", label: "Reminder", onclick: () => console.log("reminder") },
  ];
</script>

<div style="display: flex; flex-wrap: wrap; gap: 16px 22px; width: 338px">
  <ActionsWidget ariaLabel="Notes shortcuts" {actions} />
  <ActionsWidget size="medium" title="Notes" icon="pencil" tone="tinted" {actions} />
</div>
