# Tabs

Document tabs that switch panels: a muted strip whose current tab joins its panel, the same look as TabBar inside MainWindow.

**The consumer provides** `tabs`: `{ label, content }` and an `aria-label`. `defaultIndex` picks the first panel.

**Use**
- The whole widget is one box: `bgColor-default`, a `borderColor-default` hairline, `borderRadius-large` and `shadow-resting-small`.
- Tabs sit on a `bgColor-muted` strip ruled off by a `borderColor-default` line. Tabs are 32px, 14px at weight 600 in `fgColor-muted`; hover adds `control-transparent-bgColor-hover`.
- The current tab lifts onto `bgColor-default` with hairline sides and `fgColor-default` text, and flows straight into the panel with no line between them. Its top corners are squircles (a true superellipse via `corner-shape: squircle`, `borderRadius-medium` where that is unsupported).
- The panel pads 16px. Arrow keys move between tabs (ARIA `tablist`).

**Don't** use Tabs for page navigation (UnderlineNav) or for changing a value (SegmentedControl). For tabs people close, reorder or add, use TabBar. Keep labels to one or two words.

## On a phone

Inside a touch scope Tabs becomes a swipeable pager: a strip of 48px tabs over panels laid side by side on `scroll-snap`.

- **The bar follows the scroll.** A 2px `borderColor-accent-emphasis` bar under the strip slides and stretches between tabs as the panels move, one to one with the finger, with no easing of its own.
- **Swipe** the panels: the next tab takes over, with one tick, as the swipe passes halfway. Release and the browser's snap settles the page.
- **Tap** a tab: the panels scroll there and the bar rides along. The selected label is `fgColor-accent` at 600.
- Up to four tabs share the width; five or more scroll their strip, which keeps the selected tab in view.
- Tabs can carry an `icon` and a `count`. `index` and `onChange` make it controlled.
- A mouse can drag the panels too. Arrow keys, Home and End move between tabs; hidden panels are `inert`.
- Use it for sibling views of one thing (a profile's posts, replies and likes). For two or three views without swiping, use SegmentedControl; between sections of an app, BottomNav.
