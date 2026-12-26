# Spinner

A rotating arc that says "working on it" for waits under about ten seconds: Primer's spinner, chasing its tail.

**The consumer provides** nothing required. Optional: `size` (`small` 16px, `medium` 32px default, `large` 64px, or a number), `label` (announced to screen readers, default "Loading"), `kind`, `className`.

**Use**
- The arc is `fgColor-accent` (it takes `color` from its context if you set one) on a `borderColor-default` track.
- Sleepy turns once every 1.6 seconds with a steady arc; playful turns faster and the arc stretches and shrinks.
- Inside a button, use `small` and keep the label: "Merging…".
- It keeps turning under reduced motion because it carries information.

**Don't** show a spinner for under 300ms, use more than one per region, or use it for page loads (use Skeleton).
