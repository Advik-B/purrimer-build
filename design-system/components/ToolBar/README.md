# ToolBar

A strip of ToolButtons and small widgets: Qt's QToolBar.

**Qt mapping.** `addAction` → an item (ToolButton props), `addSeparator` → `{ separator: true }`, `addWidget` → `{ widget, key }`, a spacer widget → `{ spacer: true }`, `toolButtonStyle` (applies to every item unless an item sets `buttonStyle`), `orientation`, `movable` (shows a grabber), `floating`.

**The consumer provides** `aria-label` and `items` (or children).

**Use**
- Separators are 20px `borderColor-default` hairlines. Left and Right move focus between buttons.
- A floating toolbar is an overlay surface: `overlay-bgColor`, hairline, `borderRadius-large`, `shadow-floating-small`.
- Every icon-only button has a label, read as its accessible name.

**Don't** fill a toolbar with more than about a dozen actions; move the rest into a menu.
