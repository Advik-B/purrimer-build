# Menu

A popup menu with shortcuts, checkable items and submenus: Qt's QMenu. It is the surface MenuBar and ToolButton open; ActionMenu remains the Button-plus-menu for web layouts.

**Qt mapping.** QAction → an item `{ label, icon, shortcut, checkable, checked, radio, disabled, variant: "danger", onSelect, items }`; `addSeparator` → `{ divider: true }`; `addSection` → `{ group: "Label" }`; `addMenu` → an item with `items` (one level); `exec(pos)` → `x`/`y` for a context menu; `triggered` → `onSelect(item, index)`; `aboutToHide` → `onClose`.

**The consumer provides** `items` and either `inline` (for docs) or `onClose` with `x`/`y`. Optional: `aria-label`, `closeOnSelect` (default true).

**Use**
- An ActionList on `overlay-bgColor` with a hairline, `borderRadius-large` and `shadow-floating-small`. Shortcuts show as keycaps on the right; checked items show a check (radio items a dot) in the leading column, which is reserved for every row when any row has an icon or a check.
- An open submenu joins its parent as one shape: it sits flush on the parent's right edge with its first row level with the row that opened it, the shared edge disappears, concave fillets of `borderRadius-medium` round the inside corners, and the pair casts one shadow. The submenu unrolls to the right (a fade under reduced motion).
- Up and Down move, Enter activates, Right opens a submenu, Left and Escape close it.

**Don't** nest more than one level, put form fields in a menu, or give a submenu its own shadow (it breaks the single shape).

## On a phone

Inside a touch scope a Menu is an ActionSheet while it is rendered: 48px rows with squircle icon tiles, checks for checkable and radio items, a chevron on a row with a submenu, which opens in place with a Back row. Keycap shortcuts are left out; phones have no shortcuts to show. A Cancel button sits at the bottom. `onClose` receives `select`, `outside` or `escape` as before.
