# Motion

Plays one catalog animation on its element, in the motion kind of its scope: sleepy by default, playful inside a playful MotionScope.

**The consumer provides** `name` (any class in the Animations catalog without its `pm-m-` prefix, such as `rise`, `pounce`, `ear-twitch`, `dialog`) and children. Optional: `as` (the element, `div` by default), `trigger`, `play`, `replay`, `index`, `delay`, `duration`, `easing`, `loop`, `paused`, `scroll`, `kind`, `onDone`, plus any attribute for the element.

**Triggers.** `mount` (default) plays once on mount. `inView` holds the first frame until the element scrolls into view. `hover` plays while hovered or keyboard-focused. `manual` plays while `play` is true. Change `replay` to any new value to play again: an error counter is a good `replay` for `hiss`.

**Use**
- `index` staggers siblings by the kind's stagger token; prefer `Stagger` for lists.
- `kind` forces a kind on this one element; prefer a `MotionScope` around the moment.
- For an element that leaves, use `Presence`, which waits for the exit before unmounting.

**Don't** wrap an element that already sets `transform` (wrap it instead), loop an attention animation, or animate the same element with two classes.
