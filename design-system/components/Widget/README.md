# Widget

The home-screen widget surface that every Purrimer widget sits on, in the three platform sizes.

**The consumer provides** `size` (`"small"` 158 by 158, `"medium"` 338 by 158, `"large"` 338 by 354; Android 2x2, 4x2 and 4x4), the content as `children`, and optionally `title` and `icon` for the header, `headerTrailing`, `footer`, `tone` (`"default"`, `"tinted"`, `"accent"`), `fluid` (fill the width at the same aspect ratio) and `href` or `onClick`, which makes the whole widget one link. Give a widget with no title an `aria-label`.

**Use**
- 16px padding (`widget-padding`), `bgColor-default`, a hairline, `shadow-resting-small` and squircle corners (`borderRadius-xlarge` where `corner-shape` is unsupported).
- The header is a 16px Octicon in `fgColor-accent` and the name at 12/16, weight 600, `fgColor-muted`.
- `tinted` sits on `bgColor-accent-muted`; `accent` is a solid `bgColor-accent-emphasis` fill with every text in `fgColor-onEmphasis`. One accent widget per set, for a figure or a ring.
- A tappable widget lifts to `shadow-resting-medium` on hover and presses to 98% while held.
- StatWidget, ListWidget, ProgressWidget and ActionsWidget cover most needs; build on Widget only for something they do not.

**Don't** scroll inside a widget, put inputs, toggles or menus in it, or give it more than one job.
