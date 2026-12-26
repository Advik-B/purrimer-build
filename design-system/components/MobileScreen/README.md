# MobileScreen

The layout of one mobile screen: AppBar on top, a scrolling body, an optional FAB, BottomNav at the bottom and a slot for overlays.

**The consumer provides** `appBar`, `bottomNav`, `fab` and `overlays` (BottomSheet, Snackbar) as elements, and the body as `children`. `surface="inset"` paints the body `bgColor-inset` for inset ListSections.

**Use**
- One MobileScreen per screen, rendered straight into `body` (or into a MobileFrame for mockups). It is `100dvh` tall, sets `data-density="touch"` and pads for the top safe area; only the body scrolls.
- The FAB floats 16px above the BottomNav, or above the bottom safe area when there is no BottomNav. Snackbars in `overlays` sit above the BottomNav for the same reason.
- Use `surface="inset"` for settings and forms (inset ListSections on `bgColor-inset`), the default `bgColor-default` for feeds and inboxes (plain ListSections).

**Reacts to scrolling.** The body's scroll drives `--pm-scroll-p` (0 to 1 over the first 48px) on the screen without re-rendering it. The AppBar stays flat at the top and gains its hairline and `shadow-resting-xsmall` once content runs under it; a large title shrinks toward the small title size and its subtitle folds away; an extended FAB folds to its icon while scrolling down (`pm-mscreen-down`) and opens again on the way up. Your own CSS can read the same variable and classes.

**Pull to refresh.** Pass `onRefresh`, a function that returns a promise. At the top of the body, pulling down shows an arrow that follows the finger at half speed, turns over and ticks at 64px, and spins after release until the promise settles. Keep a visible way to refresh too, such as an AppBar action.

**Don't** nest MobileScreens, put a second scroll area inside the body, or add your own padding for notches: the screen and its parts read `env(safe-area-inset-*)`.
