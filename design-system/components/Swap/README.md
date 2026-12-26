# Swap

Crossfades from one child to the next when `swapKey` changes: Copy becomes Copied, Follow becomes Following, a count becomes the next count.

**The consumer provides** `swapKey` and the current child. Optional: `enter` (default `rise`), `exit` (default `hop-up`), `duration`, `as`, `aria-live`, `className`. `cue` plays a sound with the change: `cue={copied ? "copy" : null}`.

**Use**
- Button labels and icons after an action, with `aria-live="polite"` when the change matters to screen reader users.
- Both children share one grid cell, so the width settles to the wider of the two while they overlap.

**Don't** swap long text or whole panels (use Presence or tab-next and tab-prev).
