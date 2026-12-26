# CountUp

Animates a number to its value: ticking up, or rolling each digit like an odometer.

**The consumer provides** `to`. Optional: `from` (default 0), `decimals`, `prefix`, `suffix`, `locale`, `format`, `mode` (`count`, default, or `roll`), `duration`, `trigger` (`mount` or `inView`), `play`, `kind`, `className`.

**Use**
- Stats on a dashboard's first view, a streak, a total after an action.
- Digits are set in JetBrains Mono (`numeric`) at weight 500 with a slashed zero, so every digit has the same width and nothing jitters while it counts. Separators (`,` `.`) are pulled in so "1,284" reads as one number, not a spaced-out code. Size it with a `text-stat*` style or the parent's font size; don't override the family back to Quicksand.
- Sleepy eases out over 900ms; playful springs a little past the value and settles.
- `roll` rolls the right digit first, each digit on the kind's stagger.
- A total that changes within a second of a tap or key press plays `land` as it settles, in Latte and Mocha. First counts and live updates stay silent.
- Screen readers hear only the final value.

**Don't** count numbers that update live every second (render them plainly), or count money in a financial confirmation.
