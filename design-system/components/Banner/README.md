# Banner

A full-width message about the page or a section: info, warning, critical, success or upsell.

**The consumer provides** `variant`, a body (one or two sentences ending in a full stop), and optionally `title`, `actions` (Buttons) and `onDismiss` (pass a function, or `null`, to show the close button).

**Use**
- Fill is the role's `bgColor-*-muted` with a 35% hairline of its border colour, `borderRadius-large`, 14px 16px padding. The icon takes `fgColor-*`; the text stays `fgColor-default`.
- `info` is sapphire, `warning` amber, `critical` red, `success` green, `upsell` mauve.
- Critical banners use `role="alert"`; the rest `role="status"`.
- A critical banner plays `error` as it appears. The rest are silent unless you pass a `cue`, such as `cue="warning"` for an expiring session.
- Titles are Quicksand at 16px.

**Don't** stack more than one banner per region, use a banner for form-field errors (use the field's validation message), or write "Error:" before the text.

## On a phone

Inside a touch scope a Banner with an `onDismiss` function can be swiped sideways to dismiss. It follows the finger and fades, over a `bgColor-neutral-muted` panel with a close mark on the uncovered side. Past 30% of its width the mark fills with `bgColor-neutral-emphasis` and the phone ticks; release, or a quick flick, slides it out and closes the gap before `onDismiss` runs. Release earlier and it springs back. A vertical drag is left to scrolling, and the close button stays for taps, keyboards and screen readers. Banners without `onDismiss` do not move. Place it at the top of the screen body, full width inside the gutter.
