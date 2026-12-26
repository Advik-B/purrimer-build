# BottomNav

The bottom navigation bar: three to five top-level destinations, shown as Octicons, with the current one marked by a short mauve bar.

**The consumer provides** `items`: `{ label, icon, activeIcon?, badge?, key?, href?, onClick? }`, the current `value` (an item's `key`, else its index) or `defaultValue`, `onChange`, and an `aria-label` (default "Main"). `badge` is a number or `true` for a dot. Pass `showLabels` to show each label under its icon.

**Use**
- 56px tall (`mobile-bottomNav-height`) plus the bottom safe area, `bgColor-default` with a `borderColor-default` hairline on top. Items share the width equally.
- Icons only by default. Every `label` is still required: it stays in the accessibility tree as the item's name. Choose Octicons that read on their own (home, bell, person); when one does not, or the app has five destinations, turn on `showLabels`.
- The current item stays flat: its icon (and label) turn `fgColor-accent` and a 32 by 2px `bgColor-accent-emphasis` bar sits on the top edge, the UnderlineNav mark turned over. Other icons are `fgColor-muted`. There is no fill behind the current icon.
- Shown labels are `text-mobile-navLabel` (12/16), weight 600 on the current item.
- Badges are `bgColor-danger-emphasis` with `fgColor-onEmphasis` and a 2px ring of `bgColor-default`; the count is also read out to screen readers ("3 new").
- The current item has `aria-current="page"`. Pressing an item shows the `control-transparent-bgColor-hover` fill behind its icon and dips the icon slightly.
- There is one marker, and it slides from the old tab to the new one (`duration-slow` on `easing-sleepy-move`; a spring inside `data-motion="playful"`).
- **Scrub:** press anywhere on the bar and slide. The marker follows the finger, the tab under it lifts and turns `fgColor-accent`, the phone ticks at each tab, and the tab under the finger opens on release.
- A badge bumps each time its count changes.

**Don't** use it for fewer than three or more than five destinations, for actions (use a FAB), or for switching views inside one screen (SegmentedControl). Don't mix icon-only and labelled bars in one app.
