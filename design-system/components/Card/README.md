# Card

Primer's Box with Sleepy Cat's softness: a bordered, lifted container with an optional header and divided rows.

**The consumer provides** optional `title` (Quicksand header), `headerVisual`, `headerActions` (buttons), `rows` (an array of row contents, each divided by a `borderColor-muted` rule) and `children` (the body). `interactive: true` with `onClick` makes the whole card a target.

**Use**
- Fill `bgColor-default`, a `borderColor-default` hairline, `borderRadius-large`, `shadow-resting-small`. Interactive cards lift to `shadow-resting-medium` on hover.
- The header is `bgColor-muted` with a hairline beneath, 12px 16px padding, title in `text-title-small`.
- Body padding is `stack-padding-normal` (16px). Dense lists go in `rows`, not in separate cards.
- One handwritten greeting in `pm-card-script` (Playwrite GB S, `fgColor-accent`) is allowed on a welcome card.

**Don't** add a coloured left-border accent, put a gradient behind a card, or nest cards more than one level.
