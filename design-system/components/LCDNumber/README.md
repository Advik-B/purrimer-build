# LCDNumber

A seven-segment readout: Qt's QLCDNumber.

**Qt mapping.** `display()` → `value` (a number or string; digits, A–F, a few letters, `-`, `.`, `:`), `digitCount`, `mode` (`dec`, `hex`, `oct`, `bin`), `segmentStyle` (`filled`, default, `outline`, `flat`), `smallDecimalPoint`, `overflow` → `onOverflow`. Overflow shows dashes.

**The consumer provides** `value` and `aria-label` (the readout is announced as "label: value"). Optional: `height` (px, default 40).

**Use**
- A `bgColor-inset` well with a hairline, `shadow-inset` and `borderRadius-medium`. Lit segments are `fgColor-accent`, unlit ones a faint `borderColor-muted`, slanted 6 degrees.
- For clocks, counters and instrument panels. Stat tiles and KPIs use JetBrains Mono (`text-stat`) instead.

**Don't** set running text or table figures in it.
