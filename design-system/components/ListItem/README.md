# ListItem

One row of a mobile list: an optional leading icon tile or avatar, a headline, supporting text and a trailing value, control or chevron.

**The consumer provides** `headline`, and optionally `supporting` (up to two lines), `overline`, `leading` (an Octicon name for a 32px squircle tile, or an element such as an Avatar), `leadingTone` (`neutral` or a role) for the tile, `trailingText`, `trailing` (a control such as a Toggle), `onClick` or `href`, `chevron`, `selected`, `destructive` and `disabled`. Place ListItems inside a ListSection.

**Use**
- 48px tall with one line, 64px with supporting text (`mobile-row-height`, `mobile-row-height-twoLine`), 16px inline padding. The headline is `text-mobile-body` (16/24), supporting text 14/20 `fgColor-muted`.
- Tappable rows (`onClick` or `href`) show a chevron by default and the `control-transparent-bgColor-selected` fill while pressed. A row with a `trailing` control is not tappable itself: the control is the target. Give a trailing Toggle `hideStatus`; the row already says what it controls.
- Icon tiles pair a role's `*-muted` fill with its `fgColor-*` icon. Use the tone to group settings by kind, not to mark status.
- `destructive` sets the headline in `fgColor-danger` (for "Sign out", "Delete account"); put that row in its own section, last.

**Swipe actions.** `swipeStart` (revealed by dragging toward the end of the line) and `swipeEnd` (toward the start) each take one `{ label, icon, tone, onSwipe }`. The row follows the finger over a panel in the tone's `*-muted` fill naming the action; past 40% of the row the panel turns `*-emphasis`, the mark grows and the phone ticks, and releasing commits. Releasing earlier springs back. The row still scrolls vertically, and a swipe never also counts as a tap. Each swipe action is also a hidden button that keyboards and screen readers reach and that shows while focused.

Use swipes for frequent, reversible actions (archive, mark as read, pin) and follow a destructive one with an Undo Snackbar. Keep the same action on the row's detail screen.

**Don't** put two controls in one row, put a Button in `trailing` (make the row tappable instead), or let the headline wrap: write a shorter one.
