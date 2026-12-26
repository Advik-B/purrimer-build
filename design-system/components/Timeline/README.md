# Timeline

A vertical history of events on an item: commits, reviews, state changes.

**The consumer provides** `items`: `{ content, icon?, tone?, condensed? }`, where `tone` is `accent`, `success`, `done` or `danger` for a solid badge, and `{ break: true }` for a gap between eras.

**Use**
- A 2px `borderColor-muted` line runs down the left; each event has a 32px badge (`bgColor-muted` with a `fgColor-muted` icon and a 2px `bgColor-default` ring). Tones fill the badge with the role's emphasis colour and `fgColor-onEmphasis`.
- `condensed` items use a bare 16px icon for minor events (commits, label changes).
- Body text is `text-body-medium` in `fgColor-muted` with the actor in weight 600 `fgColor-default`.

**Don't** colour every badge; reserve tones for state changes.

**Source.** The Primer Web Figma file has no Timeline component, so these values follow Primer's published Timeline spec.
