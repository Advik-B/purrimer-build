import { CommandLinkButton } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: "4px" }}>
      <CommandLinkButton title="Create a new project" description="Start from an empty folder with the default settings." onClick={() => console.log("new")} />
      <CommandLinkButton title="Open an existing project" description="Pick a folder that already has a project file." />
      <CommandLinkButton title="Restore from backup" description="No backups were found on this computer." disabled />
    </div>
  );
}
