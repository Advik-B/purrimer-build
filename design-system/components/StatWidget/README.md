# StatWidget

A widget for one figure: a label, the number, an optional change and an optional sparkline.

**The consumer provides** `value` (preformatted, such as "8,204"), and optionally `label`, `unit`, `delta` (`{ value, trend: "up" | "down" | "flat", tone? }`), `sparkline` (an array of numbers), `caption`, plus every Widget prop (`size`, `title`, `icon`, `tone`, `href`, `fluid`).

**Use**
- The value is JetBrains Mono at `text-stat` (32/40), 40/48 in a large widget, weight 500, tabular digits and a slashed zero. The unit and label are Mona Sans in `fgColor-muted`.
- The delta pairs an arrow Octicon with its value: up is `fgColor-success`, down `fgColor-danger`, flat `fgColor-muted`. Set `tone` when down is good (errors, response time).
- The sparkline is a 2px `fgColor-accent` line at the bottom: 32px tall, 96px in a large widget. It is decoration; the figure carries the meaning.
- This is the one widget that suits `tone="accent"`.

**Don't** show two figures in one StatWidget, or a sparkline with fewer than five points.
