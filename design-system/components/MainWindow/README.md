# MainWindow

An application shell: Qt's QMainWindow, with its menu bar, toolbars, dock areas, central widget and status bar.

**Qt mapping.** `setMenuBar` → `menuBar`, `addToolBar` → `toolBars`, `addDockWidget` → `leftDock`, `rightDock`, `bottomDock` (sizes as fractions: `leftDockSize`, `rightDockSize`, `bottomDockSize`), `setCentralWidget` → `central`, `setStatusBar` → `statusBar`. `windowTitle` and `windowIcon` draw a title strip when the shell stands in for a desktop window.

**The consumer provides** the parts as elements and a `height` (default 480).

**Use**
- One box: hairline, `borderRadius-large`, `shadow-resting-small`. Dock areas are separated by Splitter handles, so people can resize them.
- Keep the app max width at 1280px as the README's layout rules say; the shell is for tools, not marketing pages.

**Don't** nest MainWindows, or use the shell for a page that only needs a header.
