import { TabBar } from "~/purrimer";

const pages = [
  "Install the package, then import the theme once.",
  "export const theme = createTheme();",
  "Ship the dark palette next week.",
];

export default function Example() {
  return (
    <div style={{ height: "128px", display: "flex", "flex-direction": "column" }}>
      <TabBar
        label="Open files"
        tabsClosable
        addButton
        tabs={[
          { label: "README.md", icon: "file", modified: true },
          { label: "theme.ts", icon: "file-code" },
          { label: "Notes", icon: "note" },
        ]}
        panel={(i) => pages[i]}
      />
    </div>
  );
}
