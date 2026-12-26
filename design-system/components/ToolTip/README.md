# ToolTip

A short label that appears on hover and focus: Qt's QToolTip. With `whatsThis`, it becomes QWhatsThis: a click-to-open explanation.

**The consumer provides** `text` and one focusable child (the trigger). Optional: `placement` (`top`, `bottom`, `left`, `right`), `delay` (ms, default 500), `disabled`, `defaultOpen` (docs).

**Use**
- Tooltips are inverse: `bgColor-emphasis` with `fgColor-onEmphasis`, 12/16 text, `borderRadius-small`, at most 240px. They name icon-only buttons and add a keyboard shortcut; Escape hides them.
- WhatsThis bubbles are overlay surfaces (`overlay-bgColor`, hairline, `borderRadius-large`, `shadow-floating-small`) up to 280px, opened from a question-mark IconButton.

**Don't** put anything people must read or click in a tooltip.

## On a phone

Nothing hovers on a phone, so inside a touch scope ToolTip renders only its child. Give icon-only buttons an `aria-label` (they need one anyway), write anything people should read as visible caption text, and put a longer explanation behind an InfoButton, which opens it in a sheet.
