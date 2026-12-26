# HoldMenu

Press and hold a button to open more options around it, slide onto one and release to choose it; a plain tap still does the button's own job.

**The consumer provides** one button element as `children` (a Button, IconButton or FAB), `items`: `{ label, icon, onSelect?, variant?: "danger", disabled? }`, and optionally `onSelect(item, index)`, `layout` (`"stack"` or `"arc"`), `direction` (`"up"`, default, or `"down"`), `align` (`"end"`, default, or `"start"`), `tapOpens` for a button with no action of its own, `holdDelay` and an `aria-label` for the menu. FAB builds one from its `actions` prop.

**Use**
- After `duration-hold` (400ms) the options open around the trigger on an `overlay-backdrop-bgColor` scrim, with a short tick on phones that support it. Moving more than 10px before then cancels the hold, so a scroll that starts on the button stays a scroll.
- While the finger is down, the option under it (or within 24px of it) lifts and fills with `button-primary-bgColor-rest`; releasing chooses it. Releasing on the trigger keeps the menu open for tapping; releasing anywhere else closes it with nothing chosen.
- **Two layouts.** `stack`, the default, is a column of labelled options next to the trigger: 48px squircle icons on `overlay-bgColor` with a label pill beside each. Use it unless you have a reason not to. `arc` fans icon-only options around the trigger and names the one under the finger in an inverse pill above them; use it for two to four options whose icons read on their own, on a FAB or a button in a screen corner where a column would run off the screen. Item 0 sits nearest the trigger in both.
- Keyboard and screen readers: the trigger has `aria-haspopup="menu"`. Right-click, the Menu key, Shift+F10 or the arrow key pointing at the menu open it for tapping; arrows move between options, Escape closes and returns focus. The options are `menuitem`s.
- Hold two to six options. Put the most common first, nearest the finger.

**Don't** mix the two layouts on one screen, use the arc for options that need their labels to be told apart, put a HoldMenu on a list row or anything that scrolls (rows swipe instead), hide an action that has no other path behind it, or open a second menu from an option.
