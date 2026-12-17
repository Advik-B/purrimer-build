import { TreeView } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ width: "328px" }}>
      <TreeView
        label="Project"
        height={188}
        defaultExpanded={["src"]}
        defaultSelected="index"
        columns={[{ label: "Name" }, { label: "Size", width: 72, align: "right" }]}
        nodes={[
          {
            id: "src",
            label: "src",
            icon: "file-directory",
            openIcon: "file-directory-open-fill",
            children: [
              { id: "components", label: "components", icon: "file-directory", children: [{ label: "Button.tsx", icon: "file-code" }] },
              { id: "index", label: "index.ts", icon: "file-code", columns: ["2 KB"] },
              { id: "theme", label: "theme.ts", icon: "file-code", columns: ["6 KB"] },
            ],
          },
          { id: "readme", label: "README.md", icon: "file", columns: ["4 KB"] },
        ]}
      />
    </div>
  );
}
