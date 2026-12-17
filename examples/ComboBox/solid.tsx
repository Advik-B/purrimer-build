import { ComboBox } from "~/purrimer";

export default function Example() {
  return <ComboBox label="Language" options={["Go", "Python", "Rust", "TypeScript", "Zig"]} defaultValue="Python" />;
}
