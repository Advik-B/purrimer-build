# ColumnView

Browses a hierarchy as side-by-side columns: Qt's QColumnView (Finder's column view).

**Qt mapping.** the model → `nodes` (as in TreeView), the current index path → `path`/`defaultPath` with `onPathChange(ids)`, `setPreviewWidget` → `preview(node, path)` for a leaf, `setColumnWidths` → `columnWidth` (200px), `clicked` → `onSelect(node, path)`, `activated` → `onActivated`.

**Use** for deep trees of files or categories. The selected item in each earlier column keeps a `control-transparent-bgColor-selected` fill; the last one is `bgColor-accent-muted`. Right moves into the next column, Left back.

**Don't** use it for shallow data; a TreeView is shorter.
