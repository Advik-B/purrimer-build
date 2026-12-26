# Presence

Keeps a child mounted until its exit animation has finished, so things can leave as gently as they arrived.

**The consumer provides** `show` and one child. Optional: `enter` (default `rise`), `exit` (default `lie-down`), `collapse`, `duration`, `delay`, `index`, `kind`, `onExited`, `as`, `className`, `style`.

**Use**
- Pair entrances and exits from the catalog: `rise` and `lie-down`, `pounce` and `tuck`, `unfurl` and `furl`, `dialog` and `dialog-out`, `toast` and `toast-out`.
- `collapse` closes the height gap after the exit: use it for rows removed from a list so the rows below slide up instead of jumping.
- Show and hide a Banner, a Dialog, a toast or an inline form with it.

**Don't** use it for elements that toggle many times a second, or nest two Presences around the same element.
