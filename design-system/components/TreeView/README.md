# TreeView

A hierarchical list, optionally with columns: Qt's QTreeView and QTreeWidget.

**Qt mapping.** QTreeWidgetItem → `nodes: [{ id, label, icon, columns, children, disabled }]` (`icon` may be a function of the open state, for folders), `setHeaderLabels` → `columns: [{ label, width, align }]`, `expanded`/`collapsed` → `expanded`/`onExpandedChange(ids)`, `currentItem` → `selected`/`onSelect(id, node)`, `itemActivated` → `onActivated`, `indentation` (16px), `rootIsDecorated`, `alternatingRowColors`, `headerHidden`, `expandsOnDoubleClick`.

**The consumer provides** `aria-label` and `nodes`. Nodes without an `id` are addressed by their path ("0.1").

**Use**
- 28px rows with chevrons that turn on the base curve; the header is a sticky `bgColor-muted` row in 12px weight 600. Selection is `bgColor-accent-muted`.
- Up and Down move, Right expands or enters, Left collapses or goes to the parent, Enter activates.

**Don't** go deeper than about five levels; past that, a ColumnView reads better.
