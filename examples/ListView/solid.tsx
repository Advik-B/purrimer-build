import { ListView } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ width: "308px" }}>
      <ListView
        label="Files"
        height={168}
        defaultSelected={[0]}
        items={[
          { label: "README.md", icon: "file", trailing: "4 KB" },
          { label: "src", icon: "file-directory", description: "12 files" },
          { label: "tokens.json", icon: "file-code", trailing: "18 KB" },
          { label: "LICENSE", icon: "law", trailing: "1 KB", muted: true },
        ]}
      />
    </div>
  );
}
