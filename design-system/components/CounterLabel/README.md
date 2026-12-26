# CounterLabel

A small rounded count beside a label, tab or button.

**The consumer provides** a number (format thousands as "1.2k") and optionally `variant: "primary"` for counts that need attention.

**Use** 18px tall, min 20px wide, 6px padding, 12px at weight 600, `borderRadius-full`. Secondary: `bgColor-neutral-muted` with `fgColor-default`. Primary: `bgColor-neutral-emphasis` with `fgColor-onEmphasis`.

**Don't** show a zero unless zero is meaningful, or use a counter as a status badge.
