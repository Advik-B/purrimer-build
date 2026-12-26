# UndoView

The history of an undo stack, clickable to jump back or forward: Qt's QUndoView.

**Qt mapping.** the stack's command texts → `commands`, `QUndoStack::index` → `index` (the number of commands applied), `indexChanged` → `onIndexChanged`, `emptyLabel` (default "Original state"), `cleanIndex` (marked with a "Saved" Label).

**Use** in a side dock. Undone steps after the current one are `fgColor-muted`. Pair it with Undo and Redo buttons.

**Don't** show it to people who never asked for history; most apps only need the two buttons.
