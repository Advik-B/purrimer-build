A list people put in their own order by holding a row, or pressing its handle, and dragging it to a new place.

## Use it for

- Orders people set by hand and keep: home screen sections, a playlist, a checklist's steps, favourite places.
- Short lists that fit on a screen or two. For long lists, offer sorting instead.

## How it works

- Hold a row for `duration-hold` (400ms) and it lifts with a tick: it grows slightly, takes a floating shadow and follows the finger one to one. Moving the finger before then is a scroll, not a drag.
- The grabber handle on the trailing edge lifts the row the moment it is pressed, for people who want to drag at once.
- As the row passes its neighbours they slide aside to make room, on the settle timing. The phone ticks at each new place, and gives the firmer end tick at the top and the bottom.
- Near the top or bottom of the scrolling screen the list scrolls on its own, faster the closer the finger is to the edge.
- On release the row settles into its gap and `onReorder(items, from, to)` fires. Releasing where it started, or a cancelled touch, puts everything back.
- A tap on the handle starts moving with buttons instead: the row turns `bgColor-accent-muted` and the handle becomes Move up, Move down and Done.

## Props

`items` or `defaultItems`: rows shaped like ListItem props (`key`, `headline`, `supporting`, `leading`, `leadingTone`, `trailingText`, `onClick`). `onReorder`, `header`, `footer`, `variant` (`inset` or `plain`), `disabled`, and `labels` for the announced strings.

## Accessibility

The handle is a button named "Reorder" plus the row's headline. Enter or Space starts moving; then the arrow keys, or the Move up and Move down buttons, move the row one place, Home and End move it to the ends, Done or Enter on Done places it, and Escape puts it back where it started. Each move is announced with the new position.

## Do not

- Put a reorder list and swipe actions on the same rows; one gesture per element.
- Use it to sort by a value the app already knows, such as a date or a name.
