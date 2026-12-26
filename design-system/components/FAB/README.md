# FAB

The floating action button: one squircle button for the main thing people create on a screen.

**The consumer provides** `label` (the accessible name, shown as text when `extended`), `icon` (default `plus`) and `onClick`; optionally `extended`, `variant` (`"primary"`, default, or `"default"`), `size` (`"small"` is 44px) and `disabled`. Place it in MobileScreen's `fab` slot, which floats it 16px above the BottomNav.

**Use**
- 56px (`mobile-fab-size`), `button-primary-bgColor-rest` with an `fgColor-onEmphasis` icon, `shadow-floating-small`, squircle corners (`corner-shape: squircle`, `borderRadius-large` elsewhere).
- The label is a verb phrase ("New review", "Compose"). Use `extended` on the first screen people see or when the icon alone is unclear; the collapsed FAB keeps the label as its `aria-label`.
- `variant="default"` is an `overlay-bgColor` FAB with a hairline and an accent icon, for screens where the primary colour is already used.

**Hold for more.** Give a FAB `actions` (two to six `{ icon, label, onSelect }`) and it becomes a HoldMenu trigger: a tap still runs `onClick`, and a press and hold opens the actions above it; slide onto one and release to choose it. Without `onClick`, a tap opens them too. `actionsLayout` picks the `"stack"` of labelled options (default) or the `"arc"`, for two to four actions whose icons read without labels; `onAction` receives the chosen item. See HoldMenu.

An extended FAB inside a MobileScreen folds to its icon while the screen scrolls down and opens again when it scrolls up. Under touch density it compresses slightly while pressed.

**Don't** use more than one FAB per screen, use it for navigation, share or delete, or show it on a screen with a primary Button already.
