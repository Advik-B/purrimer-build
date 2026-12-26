# Snackbar

A short message at the bottom of the screen that confirms what just happened, with one optional action.

**The consumer provides** `open`, `onClose`, the `message`, and optionally `action` (`{ label, onClick, cue }`; the Snackbar closes after it runs, and `cue: "undo"` gives an Undo its sound), `icon`, `closable` and `duration` in milliseconds (default 5000; `0` keeps it open).

**Use**
- An inverse surface: `bgColor-emphasis` with `fgColor-onEmphasis` text, `borderRadius-large`, `shadow-floating-small`, 16px from the screen edges. Inside a MobileScreen with a BottomNav it sits 8px above the nav.
- One sentence, ending with a full stop. The action is a verb ("Undo", "View"), underlined, with a 44px target.
- It is a polite live region, so screen readers announce it without moving focus.
- Swipe it sideways to dismiss it: it follows the finger, fades, and is dismissed once it travels past 30% of its width. Its timer pauses while a finger is on it.
- Prefer "Deleted. Undo" in a Snackbar to a confirmation sheet whenever the action can be reversed.

**Don't** show errors that need a decision (use a Banner or a BottomSheet), queue several at once, or put more than one action in it.
