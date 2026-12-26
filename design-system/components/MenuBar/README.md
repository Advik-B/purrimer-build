# MenuBar

The row of menus at the top of an app window: Qt's QMenuBar.

**Qt mapping.** `addMenu` → `menus: [{ label, items }]` (items as in Menu), `&` mnemonics in labels ("&File": Alt+F opens it, and the letter underlines while Alt is held), `triggered` → `onSelect(item, menuIndex, itemIndex)`, `setCornerWidget` → `cornerWidget`.

**Use**
- 28px items in `text-body-medium` at weight 400 on `bgColor-default`; hover uses `control-transparent-bgColor-hover`.
- Open, the title and its menu are one shape, as with an open ActionMenu or Select: the title takes `overlay-bgColor` and the `borderColor-default` hairline, drops its bottom corners and flares into the menu with a concave fillet of `borderRadius-medium`. The menu starts flush beneath it with a square top-left corner, the pair casts one shadow, and the menu unrolls downward (a fade under reduced motion).
- Click opens a menu; while one is open, hovering another switches to it. Left and Right move along the bar (and between open menus), Down or Enter opens.

**Don't** use a MenuBar in web pages that are not app shells, put actions directly on the bar (every entry opens a menu), or give the open title its own fill or shadow (it breaks the single shape).
