# ListView

A selectable list or icon grid: Qt's QListView and QListWidget.

**Qt mapping.** QListWidgetItem → `items: [{ label, icon, description, trailing, checkable, checked, disabled }]` (strings work too), `viewMode` (`list` or `icon`), `selectionMode` (`single`, `multi`, `extended`, `none`), `selectedIndexes` → `selected`, `itemSelectionChanged` → `onSelectionChanged(indices)`, `activated`/`doubleClicked` → `onActivated(index, item)`, `itemChanged` → `onItemChanged(index, checked)`, `alternatingRowColors`.

**The consumer provides** `aria-label` and `items`; a `height` to scroll.

**Use**
- Rows are 32px at `borderRadius-medium` inside a hairline box; selected rows take `bgColor-accent-muted` and their icon turns `fgColor-accent`. Icon mode is a grid of 96px tiles with 24px icons.
- Extended selection works as on the desktop: Shift extends, Ctrl toggles, Ctrl+A selects all. Space checks a checkable row; Enter activates.

**Don't** use a ListView for menus (ActionList) or for rows with several columns (TableView).
