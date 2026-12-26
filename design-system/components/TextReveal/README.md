# TextReveal

Reveals a line word by word or letter by letter with any entrance, or untangles it from scrambled letters.

**The consumer provides** `text`. Optional: `by` (`word`, default, or `letter`), `effect` (`reveal`, default, or `tangle`), `name` (any entrance; default `rise`), `step`, `trigger`, `play`, `replay`, `kind`, `as`, `className`.

**Use**
- Titles of empty states, onboarding headlines and release highlights. Set the type style on the element: `text-display` or `text-title-large`.
- Letter-by-letter `pounce` inside a playful scope reads as prancing letters; sleepy `rise` reads as words waking up.
- `tangle` suits codes and short identifiers: "Branch ready".
- Screen readers hear the whole text at once.

**Don't** reveal body text, or more than one line per screen.
