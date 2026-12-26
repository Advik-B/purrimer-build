# ProgressWidget

A widget for how far along something is: a ring or a bar with a label.

**The consumer provides** `value` and `max` (default 100), and optionally `label`, `caption`, `valueText` (default the percentage), `display` (`"ring"`, default, or `"bar"`), plus every Widget prop.

**Use**
- The ring is 64px in small, 72px in medium and 120px in large, an 8px `controlTrack-bgColor-rest` track with a round-capped `bgColor-accent-emphasis` arc and the value in JetBrains Mono in the middle; keep `valueText` to four characters ("64%", "7/9"). In medium and large widgets the text sits beside the ring.
- The bar mode shows the value at `text-stat`, the label and caption, and an 8px bar along the bottom.
- The arc and bar fill on `duration-sleepy-long` when the value changes; with reduced motion they jump.
- It is a `progressbar` with `aria-valuetext`, so the label and value are read together.

**Don't** show a ProgressWidget for something with no end (use StatWidget), or more than one ring per widget.
