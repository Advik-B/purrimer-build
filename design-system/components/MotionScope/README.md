# MotionScope

Sets the motion kind for everything inside it: `sleepy`, the default, or `playful` for a moment that deserves it.

**The consumer provides** `kind` and children. Optional: `reduce` (an in-app reduced motion setting for everything inside), `as`, `className`, `style`, `contents`.

**Use**
- Wrap a moment, not a page: a success card, an empty state, an onboarding step, a celebration Dialog.
- The closest scope wins. Wrap errors inside a playful region in `MotionScope kind="sleepy"`.
- It renders `display: contents` and adds no box unless you pass `className` or `style`, so it never changes layout.
- Without React, set `data-motion="playful"` (or `data-motion-reduce`) on any element: it is the same switch.

**Don't** make whole apps, settings pages, tables or destructive flows playful.
