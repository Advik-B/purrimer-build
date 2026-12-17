import { ToolBox } from "~/purrimer";

const pages = ["Background, Cat, Shadow", "12 images, 4 icons", "Last saved 2 minutes ago"];

export default function Example() {
  return (
    <ToolBox
      items={[
        { label: "Layers", icon: "stack", count: 3 },
        { label: "Assets", icon: "image" },
        { label: "History", icon: "history" },
      ]}
      page={(i) => pages[i]}
    />
  );
}
