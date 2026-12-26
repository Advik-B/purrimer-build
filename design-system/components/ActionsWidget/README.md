# ActionsWidget

A widget of shortcuts: up to four squircle tiles (eight in large) that each open one action in the app.

**The consumer provides** `actions`: `{ icon, label, href?, onClick? }`, and optionally every Widget prop except `href` and `onClick`: here each tile is its own link and the surface is not.

**Use**
- Small is a 2 by 2 grid of icon-only tiles (the label becomes the `aria-label`); medium is one row of four with labels; large is two rows of four.
- Tiles are `bgColor-muted` squircles, at least 44px, with a 24px Octicon in `fgColor-accent` and a 12/16 label at weight 600. On `tone="tinted"` the tiles turn `bgColor-default`.
- Labels are one or two words, verb first where possible ("Scan", "New note").

**Don't** use `tone="accent"`, mix navigation with actions, or put fewer than two actions in it.
