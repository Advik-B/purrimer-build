# FileDialog

Opens or saves files in a tree you provide: Qt's QFileDialog.

**Qt mapping.** `fileMode` (`open`, `openMultiple`, `save`, `directory`), `directory` (a path such as "Pictures/2026"), `nameFilters` and `selectedNameFilter`, `defaultSuffix`, `selectFile` → `defaultFileName`, `viewMode` (`detail` or `list`), `fileSelected`/`filesSelected` → `onAccept(paths)`, `directoryEntered` → `onDirectoryEntered`. `files` is the tree: `[{ name, type: "dir" | "file", size, modified, hidden, children }]`.

**Use**
- Back, forward and up buttons, breadcrumbs, a Places sidebar of top-level folders, then a TableView (details) or icon ListView (list). Double-click or Enter opens a folder or accepts a file.
- The accept button names the action ("Open", "Save", "Choose") and stays disabled until there is something to accept.

**Don't** use it to pick from your own app's records; it is for file-like hierarchies.
