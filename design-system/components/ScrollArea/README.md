# ScrollArea

A scrolling, framed region: Qt's QScrollArea.

**Qt mapping.** `horizontalScrollBarPolicy`/`verticalScrollBarPolicy` (`asNeeded`, `alwaysOn`, `alwaysOff`), `widgetResizable` (false lets content keep its own width), `setFrameShape(NoFrame)` → `frame: false`.

**The consumer provides** children, a `height` or `maxHeight`, and an `aria-label`. The region is focusable so keyboard users can scroll it.

**Use** thin scroll bars in `control-borderColor-rest`, a hairline frame and `borderRadius-large`, 16px content padding.

**Don't** nest scroll areas in the same direction.
