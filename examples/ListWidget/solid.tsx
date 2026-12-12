import { ListWidget } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "16px 22px", width: "338px" }}>
      <ListWidget
        title="Today"
        icon="checklist"
        href="#today"
        items={[
          { label: "Review squircle tabs", meta: "10:00", leading: "git-pull-request" },
          { label: "Pair with Mia", meta: "14:30", leading: "people" },
          { label: "Ship Mocha widgets", meta: "17:00", leading: "package" },
          { label: "Write release note", meta: "18:00", leading: "pencil" },
          { label: "Water the plants", meta: "19:00", leading: "sun" },
        ]}
      />
      <ListWidget
        size="small"
        title="Errands"
        icon="list-unordered"
        href="#errands"
        items={[{ label: "Cat food", done: true }, { label: "Train pass" }, { label: "Post office" }]}
      />
      <ListWidget size="small" title="Inbox" icon="bell" href="#inbox" items={[]} emptyText="All caught up." />
    </div>
  );
}
