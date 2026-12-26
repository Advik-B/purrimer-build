# ScrollBar

A standalone scroll bar for content you scroll yourself: Qt's QScrollBar.

**Qt mapping.** `orientation` (vertical by default, as in Qt), `minimum`/`maximum`, `singleStep` → `step`, `pageStep` (also sets the thumb's size), `valueChanged` → `onChange`.

**The consumer provides** `aria-label`, `aria-controls` (the region it scrolls) and `value`/`onChange`. Optional: `length` (px), `arrows` (default true).

**Use**
- A 14px `bgColor-muted` pill with a `control-borderColor-rest` thumb that darkens to `fgColor-muted` on hover. Clicking the track pages toward the pointer; the arrows step and repeat while held.
- Use it for canvases, timelines and virtualised views. Ordinary overflow uses the browser's scroll bars, which ScrollArea and the item views already style thin.

**Don't** replace native scrolling with it on ordinary pages.
