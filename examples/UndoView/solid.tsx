import { UndoView } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ width: "268px" }}>
      <UndoView height={188} defaultIndex={3} cleanIndex={2} commands={["Add button", "Move button", "Rename to Save", "Change colour"]} />
    </div>
  );
}
