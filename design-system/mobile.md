# Mobile and widgets

Purrimer grew up on the desktop: 32px controls, hover fills, menus that drop from a bar, docks, splitters and the whole Qt widget set. Those habits break on a phone. This section is the rulebook for phones, small tablets and home-screen widgets. On a mobile screen, a rule here wins over a desktop rule elsewhere in the book. Colour, type families, voice, the focus ring and the Octicon-and-word rule for status do not change.

## When a screen is mobile

A screen is mobile when the viewport is under 768px wide (Primer's `md` breakpoint) or when the target is a phone: an Android or iOS app shell, a WebView, a PWA, a Love2D or engine UI running on a phone. `Purrimer.useIsMobile()` reports the breakpoint and `Purrimer.useIsTouch()` reports a coarse pointer. Design for 360px wide first, then check 390px and 430px.

Three things set up every mobile page:

1. The viewport meta tag: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. `viewport-fit=cover` is what turns on the safe-area insets the components read.
2. `data-density="touch"` on `html` (next to `data-theme`). Every mobile component also sets it on its own root, so a single AppBar dropped into a desktop page still gets touch sizes.
3. One `MobileScreen` per screen, inside one `MobileNavigator` when the app has more than one screen. MobileScreen lays out the app bar, the scrolling body, the FAB, the bottom navigation and any overlays, and handles safe areas and `100dvh`.

```js
const P = window.Purrimer, h = React.createElement;
h(P.MobileScreen, {
  appBar: h(P.AppBar, { title: "Inbox", actions: [{ icon: "search", label: "Search" }] }),
  bottomNav: h(P.BottomNav, { items: [
    { label: "Home", icon: "home" }, { label: "Inbox", icon: "bell", badge: 3 }, { label: "You", icon: "person" }
  ] }),
  fab: h(P.FAB, { icon: "pencil", label: "New message" })
},
  h(P.ListSection, { header: "Today" },
    h(P.ListItem, { headline: "Mia", supporting: "The review is ready whenever you are.", trailingText: "9:12", onClick: open })
  )
);
```

For a mockup on a design canvas or in a preview, wrap the screen in `MobileFrame` (390 by 844, status bar, home indicator). The frame keeps BottomSheet and Snackbar inside it. It is a picture of a phone: never ship it in a real app.

## Touch density

`data-density="touch"` resizes the existing components in place. Use them as they are; do not restyle them by hand.

| What | Desktop | Touch |
| --- | --- | --- |
| `control-medium-size` (Button, TextField, Select, SegmentedControl, ActionList item) | 32px | 44px |
| `control-small-size` / `control-large-size` | 28px / 40px | 36px / 48px |
| Button label | 14px | 16px (small: 14px) |
| Input, Select and Textarea text | 14px | 16px, so iOS does not zoom on focus |
| Checkbox and Radio | 16px box | 22px box in a 44px row |
| Toggle, Checkbox and Radio rows | 20px tall | at least 44px tall |
| ActionList item | 14px, 6px padding | 16px, 10px padding |
| Tabs | 32px | 44px |
| Tap highlight | browser default | off; the `:active` fill is the feedback |

**Touch scope.** Some components change their design on touch, not only their size: the Desktop to mobile table marks them as adaptive. They switch inside a touch scope, which MobileFrame, MobileScreen, BottomSheet, MobileNavigator and `TouchScope` provide for everything inside them, and which `data-density="touch"` on `html` sets for the whole page. Pass `density="touch"` or `density="default"` to force one design. Outside a touch scope they stay exactly as they are on the desktop.

## Sizes

- **Touch targets** are at least `touch-target-min` (44px) in both directions, with 8px between neighbouring targets. A visual smaller than 44px (a 36px filter chip, a 24px icon) gets an invisible hit area that reaches 44px.
- **Screen gutter** is `mobile-gutter` (16px). Content never touches the screen edge, except full-bleed media and plain list rows.
- **Rows** are `mobile-row-height` (48px) for one line and `mobile-row-height-twoLine` (64px) for a headline plus supporting text.
- **Chrome**: AppBar `mobile-appBar-height` (56px), BottomNav `mobile-bottomNav-height` (56px) plus the bottom safe area, FAB `mobile-fab-size` (56px).
- **Sections** of a list screen sit `mobile-section-gap` (24px) apart.
- **Sheets** stop at `mobile-sheet-maxWidth` (640px) and stay centred on tablets.

## Type on phones

| Style | Size | Use |
| --- | --- | --- |
| `text-mobile-largeTitle` | Quicksand 28/36, 600 | The large AppBar title, one per screen, on top-level screens |
| `text-mobile-title` | Quicksand 18/24, 600 | AppBar titles and BottomSheet titles |
| `text-mobile-body` | Mona Sans 16/24 | Row headlines, inputs, body copy |
| `text-mobile-supporting` | Mona Sans 14/20 | Supporting text, captions, section headers |
| `text-mobile-navLabel` | Mona Sans 12/16, 600 | BottomNav labels (when shown) and widget headers only |

Body text on a phone is 16px, not 14px. Nothing that has to be read goes under 12px. `text-display` and `text-title-large` are too large for a phone screen; use `text-mobile-largeTitle`. Stat figures keep the `numeric` family. The `text-script` rule still holds: one handwritten word per screen at most.

## Layout

- **One column.** Cards and list sections stack; grids of more than two columns are for tablets. Content fills the width inside the gutters; the 768px reading column and the 296px sidebar are desktop layouts.
- **Thumb reach.** Put the primary action at the bottom: the FAB, a full-width primary Button in a sticky footer, or the last button in a BottomSheet. The AppBar holds navigation and at most two icon actions.
- **Safe areas.** MobileScreen, AppBar, BottomNav, BottomSheet and Snackbar read `env(safe-area-inset-*)`. Do not add fixed top or bottom padding for notches yourself.
- **Height.** Use `100dvh` (MobileScreen does) so the browser's toolbars do not hide content.
- **Scrolling.** Only the screen body scrolls vertically. Horizontal scrolling is allowed only in ChipGroup, Tabs and Carousel.
- **Lists, not tables.** A list screen is `ListSection`s of `ListItem`s. Use the `inset` variant on `surface="inset"` screens (settings, forms) and the `plain` variant for feeds and inboxes.
- **Forms** are one field per row, full width, labels above the field. The submit button is full width at the bottom, in a KeyboardFooter (MobileScreen's `footer`) so it rides above the on-screen keyboard. Sheets rise above the keyboard on their own, so an InputDialog's field and buttons stay in view. Give every field the `type`, `autoComplete` and `enterKeyHint` that fit it.

## Navigation

- **Three to five top-level destinations:** BottomNav. With `MobileNavigator`, pass `tabs`: it draws the BottomNav and keeps one stack per tab. Tapping the current tab goes back to its root, and tapping it again scrolls to the top. It shows icons only, with the current one marked by a short mauve bar on the top edge; pass `showLabels` only when an icon does not read on its own. Two or fewer: no navigation bar. More than five: four destinations plus "More", which opens a list screen.
- **Going deeper:** `nav.push` a new screen in `MobileNavigator` and give its AppBar `onBack: nav.pop`. Never show a TreeView or a ColumnView on a phone; each level is its own screen.
- **Switching views inside a screen:** SegmentedControl for two or three views; Tabs, a swipeable pager, when the views are siblings people flick between; UnderlineNav (it scrolls) for four or more links.
- **Overflow actions:** a `kebab-horizontal` AppBar action that opens a BottomSheet holding an ActionList.
- **Filters:** a ChipGroup under the AppBar or the SearchBar.

## Screen transitions

`MobileNavigator` holds an app's screens and moves between them. It is also a touch scope.

| Change | What moves | Timing |
| --- | --- | --- |
| Push, going deeper | The new screen slides in from the trailing edge. The old one shifts 30% the same way and dims under `overlay-backdrop-bgColor`. | `duration-sleepy-screen` (360ms) on `easing-sleepy-enter`; playful `duration-playful-screen` (300ms) on `easing-playful-snap` |
| Pop, going back | The reverse. | The same |
| Swipe back | The screen follows the finger, the one underneath follows at 30% and its dim thins. On release the move finishes or returns. | The screen timing, scaled to the distance left |
| Tab switch | A crossfade with no slide: the new tab fades in over the old one. | `duration-screen-fade` (200ms) on `easing-standard` |
| Shared element | The screens crossfade while the element marked `data-shared` travels from its old place to its new one, with the View Transitions API, or a measured glide where the browser lacks it. | The screen timing |
| Replace | The old screen fades out over the new one. | The screen timing |
| Any of these under reduced motion | A fade. | `duration-reduced` |

- Screens never overshoot, even in playful motion: a spring past the edge would show the screen underneath.
- One transition at a time. Requests made during one wait their turn, so a double tap pushes once.
- After a push, focus moves to the new screen's title; after a pop, it returns to the control that opened the screen.
- Covered screens and hidden tabs keep their scroll position and are inert.
- Use a shared element for one thing the person tapped (a photo, a card), never for several elements at once.

## Desktop to mobile

| On desktop | On a phone |
| --- | --- |
| MainWindow, MenuBar, ToolBar, StatusBar, DockWidget, MdiArea, Splitter, SizeGrip | MobileScreen with AppBar and BottomNav. None of these appear on a phone. |
| Menu, ActionMenu | Adaptive: an ActionSheet with 48px rows, submenus opening in place and Cancel at the bottom. ActionMenu can open a HoldMenu on its button instead (`touchMenu="hold"`). |
| Select, ComboBox, FontComboBox | Adaptive: a field that opens a sheet of options, with a SearchBar past ten; Select can open a wheel instead (`picker`) |
| TextField, Textarea | Adaptive: 44px, 16px text, the keyboard for the type, a clear button; Textarea grows with its text |
| A split button, or a ToolButton with a menu | A HoldMenu on the button: tap for the default, hold and slide for the rest |
| Dialog, MessageBox, InputDialog, ProgressDialog, ErrorMessage | Adaptive: an AlertSheet, a bottom sheet with the icon in a squircle tile, the text, and the buttons stacked full width |
| DialogButtonBox | Adaptive: buttons stacked full width in the desktop order, accepting button last |
| ToolTip, `whatsThis` | Adaptive: ToolTip renders only its child. Use visible caption text, or an InfoButton that opens the explanation in a sheet. Nothing may live only in a hover. |
| Tabs | Adaptive: a swipeable scroll-snap pager whose bar follows the scroll |
| TabBar | SegmentedControl or Tabs inside a screen; BottomNav between sections |
| Slider, SegmentedControl, Toggle | Adaptive: the same component in its touch design (see Gestures). Slider gains `range` and named `marks`. |
| TableView, TreeView, ColumnView, ListView, UndoView | ListSection and ListItem, one level per screen, pushed with MobileNavigator |
| StackedWidget | MobileNavigator, or a SegmentedControl over sibling views |
| Banner across the page | Adaptive: at the top of the body, full width inside the gutter; a dismissible one swipes away |
| A list with drag handles, or reorder dialogs | ReorderList: hold a row, or press its handle, and drag |
| Image previews and lightboxes | ImageViewer: pinch, double-tap, pan and drag down to close |
| A row of cards that pages | Carousel on scroll snap |
| Toast in a corner | Snackbar above the BottomNav |
| ToolButton rows | AppBar actions (up to two) and the overflow sheet |
| SpinBox | Adaptive: a stepper; holding a button repeats and speeds up |
| DateTimeEdit | Adaptive: wheels in a BottomSheet |
| CalendarWidget | DateTimeEdit's wheels |
| Wizard | Adaptive: one screen per step in a full-height sheet, a ProgressBar under the AppBar, the next button at the bottom |
| CodeEditor, KeySequenceEdit, Dial, LCDNumber, RubberBand, FileDialog, FontDialog, ColorDialog | Not for phones. Use the platform picker, or leave the feature on the desktop. |
| Hover lift on Card | No lift; the `:active` fill or the Card's own link is the feedback |

Button, Checkbox, Radio, Card, Chip, Label, StateLabel, Avatar, ProgressBar, Spinner, Skeleton and the motion components work on phones under touch density as they are. The rows marked adaptive change their design too.

## Reactivity

Motion says how things arrive and leave. Reactivity is the other half: the interface answers the finger the moment it lands, follows it while it moves, and settles when it lets go. A phone screen that only animates on its own feels like a video; one that reacts feels alive.

**The rules**

- **Answer on touch-down, not on release.** Every tappable surface changes under the finger within one frame: the `:active` fill, and under touch density a slight compression (`scale` 0.96) that springs back on release. Never wait for `click` to show that a touch landed.
- **Follow the finger one to one.** While something is dragged (a sheet, a row, a Snackbar, the BottomNav marker, the pull indicator) it moves with the finger with no easing and no lag. Easing belongs to the release.
- **Settle on the motion kind.** Releases and snap-backs use sleepy motion by default (`duration-slow` on `easing-sleepy-move`; presses release on `duration-sleepy-short` and `easing-sleepy-enter`). Inside `data-motion="playful"` the same releases spring (`easing-playful-spring`; presses on `easing-playful-pop`). The components read `--pm-settle-*` and `--pm-release-*`, which the motion scope sets, so you never pick curves per component.
- **Show the threshold before it is crossed.** Anything that commits on release (a swipe, a pull, a sheet dismiss, a hold menu option) shows its armed state while the finger is still down: a fill turns from `*-muted` to `*-emphasis`, an arrow turns over, an option lifts. Releasing short of the threshold always springs back with nothing done.
- **Haptics mark thresholds, not touches.** One short tick, where the phone supports it, when a hold menu opens, a swipe arms, a pull arms, a sheet passes its dismiss point, a scrub crosses a tab or a selection changes. Never on every tap.
- **Detents you can feel.** A value that moves in steps ticks at each detent it crosses, and gives a firmer tick (16ms instead of 8ms) when it reaches either end, so a finger can count steps and feel the stop without looking. Ranges with more than 20 steps tick at the ends only.
- **Every haptic has a sound, or a reason not to.** The same thresholds play a soft cue, for phones without haptics and for people who feel them less. In Blanc and Noir a change that is already visible stays silent. See Sound.
- **Chrome reacts to scrolling.** The AppBar is flat at the top and gains its hairline and `shadow-resting-xsmall` once content runs under it. A large title shrinks toward the small title size over the first 48px. An extended FAB folds to its icon while the screen scrolls down and opens again on the way up. MobileScreen drives all of it through `--pm-scroll-p` without re-rendering.
- **Changes come from somewhere.** State moves rather than jumps: the BottomNav marker slides from the old tab to the new one, a badge bumps when its count changes, a sheet's scrim thins as the sheet is dragged away.
- **Holding accelerates.** A held stepper repeats after `duration-hold`, a little faster each time, and later in bigger steps, so a long hold covers ground and a short one stays precise. Release stops it on the spot.
- **Screens move as a pair.** When a screen follows the finger, the one underneath moves with it at 30% and its dim thins, and a back mark rides along the edge, filling once releasing would go back. The finger always shows where the screen will land.
- **Held things lift, and the rest make room.** Whatever a finger picks up grows slightly and takes a floating shadow, and the things around it slide aside as it passes, so the gap shows where it will land. Dropped, it settles into the gap before the order changes.
- **Zoom stays under the fingers.** A pinch scales around the point between the fingers and a double-tap around the tapped point, so what people aimed at stays where it was. Past the limits the picture resists, then springs back on release.
- **Reduced motion keeps the reactions and drops the flourish.** Under `prefers-reduced-motion`, dragging still follows the finger and thresholds still show, but compressions, springs, bumps and the title shrink go away and settles become `duration-reduced` fades.

## Gestures

Every gesture is a shortcut for something a plain tap, a keyboard or a screen reader can also do. The components build those alternatives in; when you add a gesture yourself, add its alternative too.

| Gesture | Where | What happens | The other way |
| --- | --- | --- | --- |
| Press, hold and slide | `HoldMenu`, `FAB` with `actions`, ActionMenu with `touchMenu="hold"` | Rest a finger for `duration-hold` (400ms): the options open around the trigger with a tick. Slide onto one (it lifts and fills) and release to choose it. Release on the trigger to keep the menu open and tap instead; release anywhere else to cancel. A plain tap still runs the default action. | Right-click, the Menu key, Shift+F10 or the arrow key pointing at the menu open it for tapping; arrow keys move and Escape closes. A FAB with `actions` and no `onClick` opens them on a tap. |
| Swipe a row | `ListItem` `swipeStart` and `swipeEnd` | The row follows the finger over a `*-muted` panel naming the action. Past 40% of the row the panel turns `*-emphasis`, its mark grows and the phone ticks; release commits, release earlier springs back. One action per side. | Each swipe action is also a button on the row for keyboards and screen readers. Put the same action on the row's detail screen. A destructive swipe ends with an Undo Snackbar. |
| Scrub the bottom bar | `BottomNav` | Press and slide along the bar: the marker follows the finger, ticking at each tab, and the tab under the finger opens on release. | Tapping a tab. |
| Pull down | `MobileScreen` `onRefresh` | At the top of the body, pull down: an arrow follows, turns over at 64px with a tick, and spins after release until the refresh finishes. | Keep a visible refresh, such as an AppBar action. |
| Drag down | `BottomSheet` | The sheet follows the finger and its scrim thins; past 96px it ticks and closes on release. | The scrim, Escape and the sheet's own buttons. |
| Swipe sideways | `Snackbar` | The Snackbar follows and fades; past 30% of its width it is dismissed. Its timer pauses while it is held. | It closes on its own; `closable` adds a Dismiss button. |
| Drag a thumb | `Slider` | The thumb grows on touch-down and shows its value in a bubble above the finger. Thumb and fill follow the finger one to one, snapping to a named mark within 10px; the phone ticks at each detent and harder at the ends. Release settles on the nearest step. A tap on the track jumps there. | Arrow, Page, Home and End keys on each thumb; each thumb is a `slider` with value text. |
| Drag the selection | `SegmentedControl` | Press the selected segment and slide: the thumb follows, ticking at each segment, and release selects the one under it. | Tapping a segment; arrow keys in the `radiogroup`. |
| Drag the knob | `Toggle` | The knob stretches on touch-down, follows the finger along the track and flips colour at the midpoint with a tick; release keeps that side. | A tap, Space or Enter on the `switch`. |
| Turn a wheel | `WheelPicker`, DateTimeEdit, Select with `picker="wheel"` | The column scrolls one to one with momentum and snaps a row onto the band, ticking at each row and harder at the first and last. Done commits; the sheet's scrim or a drag down discards. | A tap on a row; Up, Down, Page and Home and End keys on each `spinbutton` column. |
| Hold a stepper | `SpinBox` | After `duration-hold` the value repeats, speeding from 360ms to 40ms between steps, then moving ten steps at a time. The ends tick. | A tap per step; arrow keys in the figure; typing a number. |
| Swipe panels | `Tabs` | The panels scroll on snap points and the bar under the strip follows one to one; the next tab takes over at halfway with a tick. | Tapping a tab; arrow keys in the `tablist`. |
| Swipe a banner | `Banner` with `onDismiss` | The banner follows the finger and fades over a panel with a close mark. Past 30% of its width the mark fills and the phone ticks; release, or a flick, slides it out and closes the gap. | The banner's close button. |
| Hold and drag a row | `ReorderList` | Hold a row for `duration-hold`, or press its handle: it lifts with a tick and follows the finger. The other rows slide aside as it passes, ticking at each new place and harder at the ends; near the screen's edge the list scrolls. Release settles it into the gap. | A tap on the handle, or Enter or Space, starts moving with Move up, Move down and Done buttons and the arrow keys; Escape puts it back. |
| Swipe slides | `Carousel` | The slides scroll on snap points and the marker stretches from dot to dot with the scroll, ticking as each slide takes over and harder at the ends. | The previous and next buttons; Left, Right, Home and End on the focused track. |
| Pinch and double-tap | `ImageViewer` | The image scales around the fingers or the tapped point, up to 4x, resisting past the limits; at the top it ticks. Zoomed, one finger pans it, resisting past the edges. | The zoom buttons; Plus, Minus and 0, and the arrow keys to pan. |
| Drag a photo down | `ImageViewer` | At fit, the image follows the finger down, shrinks a little and the backdrop thins. Past 96px the close button fills and the phone ticks; release, or a flick, closes. | The Close button and Escape. |
| Swipe from the left edge | `MobileNavigator`, from the leading `mobile-edge-width` (20px) | The screen follows the finger and the one underneath shows through. Past 35% of the width the back mark fills and the phone ticks; release, or a flick, goes back. Release earlier and the screen settles where it was. A vertical drag is left to scrolling. | The AppBar back button, Alt+Left, and with `history` the browser and Android back buttons. |

**Rules for gestures**

- One gesture per element, and never one that fights scrolling: rows swipe sideways because the list scrolls up and down; hold menus go on buttons, never on rows.
- A hold menu holds two to six options. The first option sits nearest the trigger, so the most common choice is the shortest slide.
- Swipe actions are for frequent, reversible actions on a row (archive, mark as read, pin). Never put the only path to an action behind a swipe.
- Long-press on text keeps the platform's own selection. Purrimer only takes a long press on buttons that declare a HoldMenu and on the rows of a ReorderList, which never also swipe.

## Interaction

- **No hover.** Hover styles that appear on touch devices are a side effect, never a state to design for.
- **Toggles for settings.** A setting that applies at once is a Toggle with `hideStatus` in a ListItem's `trailing`. Checkboxes are for choosing several items before a submit.
- **Destructive actions** are confirmed in an AlertSheet (MessageBox on a phone) whose accepting button is the danger Button, last and nearest the thumb. Prefer an Undo in a Snackbar over a confirmation when the action can be reversed.

## Motion on phones

BottomSheets enter in `duration-slow` on `easing-sleepy-enter` and leave in `duration-sleepy-exit` on `easing-sleepy-exit`. Snackbars enter in `duration-sleepy-medium`. Hold menu options rise in `duration-base`, 30ms apart. Playful motion stays for success moments and empty states; inside it, releases spring as Reactivity describes. Under `prefers-reduced-motion` sheets, Snackbars and menus only fade. Screens move as Screen transitions describes.

## Shapes

Touch controls get squircle corners: the FAB, hold menu options, the pull indicator, the BottomNav press fill, filter chips, ListItem icon tiles, the SearchBar field, ActionsWidget tiles and every widget's outline. They use `corner-shape: squircle` where the browser supports it and the matching `borderRadius-*` token elsewhere. Static marks keep their shapes: Chip, Label, CounterLabel and people's avatars stay fully round. Sheets round their top corners at `borderRadius-xlarge`.

## Home-screen widgets

Widgets are the small surfaces an app places on the home screen or lock screen. The Widget components are the design reference and the web rendering (a PWA, an in-app widget gallery, marketing shots). When porting to WidgetKit or Jetpack Glance, keep the sizes, padding, type and tokens below.

| Size | Points | Android cells | Holds |
| --- | --- | --- | --- |
| `small` | `widget-small-size` square (158) | 2 by 2 | One figure, one ring or four actions |
| `medium` | `widget-medium-width` by `widget-small-size` (338 by 158) | 4 by 2 | A figure with a sparkline, three rows or four labelled actions |
| `large` | `widget-medium-width` by `widget-large-height` (338 by 354) | 4 by 4 | Up to seven rows or a large figure with a chart |

Use `fluid` to fill a grid cell at the same aspect ratio.

**Rules for widgets**

- **One job.** A widget answers one question at a glance: what's next, how far along, how many. If it needs a heading and two kinds of content, make two widgets.
- **No scrolling, no inputs.** A widget never scrolls and holds no text fields, toggles or menus.
- **The whole widget is one link** that opens the app at the matching screen (`href` or `onClick`). ActionsWidget is the exception: each tile is its own link and the surface is not.
- **Padding** is `widget-padding` (16px). The header is an Octicon in `fgColor-accent` and the app or widget name in `text-mobile-navLabel`, `fgColor-muted`.
- **Type.** Figures use the `numeric` family at `text-stat` (32px), 40px in a large widget. Rows are 14px. Nothing under 12px.
- **Tones.** `default` is the hairline-plus-lift surface. `tinted` sits on `bgColor-accent-muted`. `accent` is a solid `bgColor-accent-emphasis` fill with `fgColor-onEmphasis` text; use it for at most one widget in a set, and only for a figure or a ring.
- **Status** keeps its word or icon: a delta shows an arrow Octicon and its value, never colour alone.
- **Themes.** Widgets follow `data-theme` like everything else; check them in Mocha and Noir, where home screens are usually dark.
- **Content voice.** Short noun phrases and figures. "3 reviews waiting", not "You have 3 reviews waiting for you!".

## Checklist for a mobile screen

- `data-density="touch"` on `html`, the viewport meta with `viewport-fit=cover`, one MobileScreen per screen and one MobileNavigator around them.
- No desktop chrome (MenuBar, ToolBar, StatusBar, docks, splitters, MDI) and nothing that needs hover or right-click.
- Every target at least 44 by 44, 8px apart; inputs at 16px.
- The primary action within thumb reach at the bottom.
- Every touch answers on touch-down, every drag follows the finger, and every gesture has a tap, keyboard and screen-reader alternative.
- Lists instead of tables; one level of hierarchy per screen.
- Checked at 360px and 390px wide, in Blanc and Noir (the defaults), and in Latte and Mocha when the app uses the colour pair.
