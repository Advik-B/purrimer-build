import { ActionsWidget, type WidgetAction } from "~/purrimer";

const actions: WidgetAction[] = [
  { icon: "plus", label: "New note", onClick: () => console.log("new note") },
  { icon: "search", label: "Search", onClick: () => console.log("search") },
  { icon: "image", label: "Photo", onClick: () => console.log("photo") },
  { icon: "bell", label: "Reminder", onClick: () => console.log("reminder") },
];

export default function Example() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "16px 22px", width: "338px" }}>
      <ActionsWidget ariaLabel="Notes shortcuts" actions={actions} />
      <ActionsWidget size="medium" title="Notes" icon="pencil" tone="tinted" actions={actions} />
    </div>
  );
}
