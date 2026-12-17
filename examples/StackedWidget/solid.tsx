import { StackedWidget } from "~/purrimer";

const card = { padding: "16px", border: "1px solid var(--borderColor-default)", "border-radius": "6px", background: "var(--bgColor-muted)" };

export default function Example() {
  return (
    <div style={{ display: "grid", gap: "12px", width: "320px", font: "14px/20px var(--font-sans)", color: "var(--fgColor-default)" }}>
      <div style={{ "font-weight": 600 }}>Page 2 of 3</div>
      <StackedWidget currentIndex={1}>
        <div style={card}><div style={{ "font-weight": 600 }}>General</div><div style={{ color: "var(--fgColor-muted)" }}>Name and language.</div></div>
        <div style={card}><div style={{ "font-weight": 600 }}>Appearance</div><div style={{ color: "var(--fgColor-muted)" }}>Theme, density and motion.</div></div>
        <div style={card}><div style={{ "font-weight": 600 }}>Shortcuts</div><div style={{ color: "var(--fgColor-muted)" }}>Keys for every command.</div></div>
      </StackedWidget>
    </div>
  );
}
