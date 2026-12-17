import { CommandLinkButton } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: "4px" }}>
      <CommandLinkButton title="Import a project" description="Bring in files from a folder or a Git repository." />
      <CommandLinkButton title="Start from scratch" description="Create an empty project with the default settings." />
    </div>
  );
}
