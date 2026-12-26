# LoadingDots

Three small dots for short, inline waits; or three drifting bubbles while waiting on a person.

**The consumer provides** nothing required. Optional: `variant` (`steps`, default, or `snooze`), `label` (announced, default "Loading" or "Waiting"), `kind`, `className`.

**Use**
- `steps` beside text in a row, inside a chat composer, or after "Connecting".
- `snooze` for someone else's turn: "Mona is typing", "Waiting for review".
- Dots take `currentColor`, `fgColor-muted` by default.

**Don't** use dots as the only sign of progress for long operations (use ProgressBar).
