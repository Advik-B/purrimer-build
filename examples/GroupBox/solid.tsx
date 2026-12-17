import { Checkbox, GroupBox } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <GroupBox title="Notifications" checkable>
        <Checkbox label="Replies" checked />
        <Checkbox label="Weekly digest" />
      </GroupBox>
      <GroupBox title="Privacy" flat>
        <Checkbox label="Show my email" />
      </GroupBox>
    </div>
  );
}
