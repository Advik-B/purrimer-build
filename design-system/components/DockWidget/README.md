# DockWidget

A titled panel that docks to a window's edge or floats: Qt's QDockWidget.

**Qt mapping.** `windowTitle` → `title`, `features` → `closable`, `floatable`, `floating`/`topLevelChanged` → `floating`/`onFloatChanged`, `visibilityChanged` → `onVisibilityChanged`, `setTitleBarWidget(null)` → `titleBarHidden`, extra title-bar buttons → `actions`.

**Use**
- Docked, it fills its area: a 32px `bgColor-muted` title bar with a `borderColor-default` rule and 12px weight-600 title. Floating, it becomes an overlay surface with a hairline, `borderRadius-large` and `shadow-floating-small`.
- Put DockWidgets in MainWindow's `leftDock`, `rightDock` and `bottomDock`.

**Don't** hide essential navigation in a dock that can be closed without a way to reopen it (add a View menu entry).
