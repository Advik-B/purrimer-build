# MdiArea

A desktop of movable sub-windows, or tabs: Qt's QMdiArea with QMdiSubWindow.

**Qt mapping.** `addSubWindow` → `windows: [{ id, title, icon, content, x, y, width, height, minimized, maximized }]`, `viewMode` (`subWindows` or `tabbed`), `cascadeSubWindows`/`tileSubWindows` → the buttons shown with `controls`, `subWindowActivated` → `onSubWindowActivated(id)`, closing → `onClose(id)`.

**Use**
- The area is `bgColor-inset` with a hairline. Sub-windows are overlay surfaces with a 32px title bar; the active one lifts to `shadow-floating-small` and its title goes to `fgColor-default`.
- Drag the title bar to move, double-click it to maximise, use the corner grip to resize. Minimised windows wait as chips along the bottom.

**Don't** use MDI where tabs or a Splitter would do; it suits tools with many simultaneous documents.
