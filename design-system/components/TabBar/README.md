# TabBar

Document tabs that can close, move and be added: Qt's QTabBar, and QTabWidget in document mode when tabs carry `content`.

**Qt mapping.** `addTab` → `tabs: [{ label, icon, content, closable, modified, disabled }]`, `currentIndex`/`currentChanged`, `tabsClosable`, `tabCloseRequested` → `onTabCloseRequested(index)`, `movable`/`tabMoved` → `onTabMoved(from, to)`, a corner "+" → `onAddRequested`, `setCornerWidget` → `cornerWidget`.

**Use**
- Tabs sit on a `bgColor-muted` strip. The current tab joins the panel with no line between them: `bgColor-default`, hairline sides, squircle top corners (`corner-shape: squircle`, `borderRadius-medium` where unsupported), `fgColor-default` text and an accent icon. Tabs looks the same, without the close, move and add controls. Unsaved tabs show an `fgColor-attention` dot with an accessible name.
- Arrow keys move between tabs; Delete or Ctrl+W closes; Ctrl+Shift+Arrow moves a movable tab; middle-click closes. Without the callbacks, it manages its own list.

**Don't** use TabBar for page navigation (UnderlineNav) or for small panels inside a card (Tabs).
