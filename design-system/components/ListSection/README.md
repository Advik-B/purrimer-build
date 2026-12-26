# ListSection

A group of ListItems with an optional header and footer: the building block of every mobile list screen.

**The consumer provides** `ListItem`s as `children`, and optionally `header`, `footer` and `variant`: `"inset"` (default) or `"plain"`. Without a `header`, give it an `aria-label`.

**Use**
- `inset`: a rounded box inside the 16px gutter (`bgColor-default`, hairline, `borderRadius-large`, `shadow-resting-small`). Use it for settings, forms and detail screens, on a MobileScreen with `surface="inset"`.
- `plain`: full-bleed rows between two hairlines. Use it for feeds, inboxes and search results.
- The header is 14/20, weight 600, `fgColor-muted`, sentence case; the footer is 14/20 `fgColor-muted` and explains the group. Sections sit `mobile-section-gap` (24px) apart.
- Rows are divided by `borderColor-muted` hairlines that start where the text starts, not at the screen edge.

**Don't** put cards inside a section or sections inside a section. Keep a header to two or three words.
