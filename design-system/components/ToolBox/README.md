# ToolBox

A column of tabs where exactly one page is open: Qt's QToolBox.

**Qt mapping.** `addItem` → `items: [{ label, icon, content, count, disabled }]`, `currentIndex`/`currentChanged` → `currentIndex`/`onCurrentChanged`.

**Use**
- Tabs are 40px rows on `bgColor-muted`; the open one moves to `bgColor-default` with `fgColor-accent` text and a turned chevron. Pages open with Collapse, so the kind's move curve applies.
- Up and Down move between tabs.

**Don't** use it where people need several sections open at once (Collapse sections).
