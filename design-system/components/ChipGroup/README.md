# ChipGroup

A row of filter chips that narrow what a screen shows; one or several can be on.

**The consumer provides** `options`: `{ value, label, icon?, count?, disabled? }`, `value` and `onChange` (or `defaultValue`), `multiple` for several at once, `allowEmpty` to let a single choice be turned off, `wrap` to wrap instead of scroll, and an `aria-label`.

**Use**
- Chips are 36px tall with a 44px hit area, 14px at weight 600, with `borderColor-emphasis` hairlines and squircle corners, so they read as controls next to the round static Chip.
- An on chip turns `bgColor-accent-muted` with `fgColor-accent` text and a check Octicon, so the state never rests on colour alone (`aria-pressed`).
- The row scrolls sideways inside the gutter; put it under the AppBar or SearchBar. Single choice starts with the first option on.
- `count` shows a figure after the label in `fgColor-muted`.

**Don't** use chips for navigation (BottomNav, UnderlineNav), for actions, or for more than about eight filters (open a BottomSheet of Checkboxes).
