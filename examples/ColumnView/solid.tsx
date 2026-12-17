import { ColumnView } from "~/purrimer";

export default function Example() {
  return (
    <div style={{ width: "648px" }}>
      <ColumnView
        label="Project"
        height={168}
        columnWidth={160}
        defaultPath={["src", "components", "button"]}
        nodes={[
          {
            id: "src",
            label: "src",
            icon: "file-directory",
            children: [
              {
                id: "components",
                label: "components",
                icon: "file-directory",
                children: [
                  { id: "button", label: "Button.tsx", icon: "file-code", columns: ["Solid component", "4 KB"] },
                  { id: "dial", label: "Dial.tsx", icon: "file-code" },
                ],
              },
              { id: "index", label: "index.ts", icon: "file-code" },
            ],
          },
          { id: "docs", label: "docs", icon: "file-directory", children: [{ label: "guide.md", icon: "file" }] },
          { id: "readme", label: "README.md", icon: "file" },
        ]}
      />
    </div>
  );
}
