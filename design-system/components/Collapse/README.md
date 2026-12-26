# Collapse

Opens and closes content to and from its natural height, on the kind's move curve.

**The consumer provides** `open` and children. Optional: `id` (to point an `aria-controls` at it), `className`.

**Use**
- Accordions, "Show more" sections, advanced options under a form. Put `aria-expanded` on the trigger and a `pm-m-chevron` icon inside it to turn the chevron with the same timing.
- Closed content is `inert`, so it cannot be tabbed into.

**Don't** collapse content people need to compare side by side, or nest more than two levels.
