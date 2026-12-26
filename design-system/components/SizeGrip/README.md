# SizeGrip

The dotted corner that resizes a window or panel: Qt's QSizeGrip.

**The consumer provides** `onResize(dx, dy)` with the offset since `onResizeStart`, and an `aria-label` when "Resize" is not specific enough.

**Use** at the bottom-right corner of a StatusBar, an MdiArea sub-window or any resizable panel. The dots are `fgColor-muted`; arrow keys resize by 8px (40px with Shift).

**Don't** use it where the browser's own resize handle already appears (a Textarea).
