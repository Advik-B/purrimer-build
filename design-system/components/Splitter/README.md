# Splitter

Resizable panes with draggable handles: Qt's QSplitter.

**Qt mapping.** `orientation`, `sizes`/`setSizes` → `sizes` (fractions) or `defaultSizes` (any weights), `splitterMoved` → `onSplitterMoved(sizes)`, `handleWidth`, `childrenCollapsible false` → `minSize` (px, default 48).

**Use**
- The handle is an 8px hit area with a `borderColor-default` hairline; a grip pill appears on hover and focus and turns `bgColor-accent-emphasis` while dragging.
- Focus a handle and use the arrow keys (2%, 10% with Shift).

**Don't** let a pane shrink to nothing with no way back.
