# Stagger

Plays the same entrance on each child, one after another, by the kind's stagger token (90ms sleepy, 45ms playful).

**The consumer provides** children. Optional: `name` (default `rise`), `as` and `itemAs` (the wrapper and item elements, `div` by default; use `ul` and `li` for lists), `step` (ms), `start`, `trigger` (`mount` or `inView`), `replay`, `kind`, `role`, `className`, `itemClassName`.

**Use**
- First load of a list, a grid of cards, a menu's items or a form's sections.
- `row` for list rows, `rise` for cards, `pounce` for avatars and chips.
- The first 12 children are staggered; the rest arrive together after them, so long lists never wait.

**Don't** stagger exits, or re-stagger a list every time it updates (animate the inserted row with `row` instead).
