An info button that opens a short explanation in a bottom sheet: what a phone uses where the desktop would use a tooltip.

## Use it for

- A sentence or two that helps but would crowd the screen: what a setting does, why a figure is estimated. Put it after the label or in a ListItem's `trailing`.

## How it works

- A 44px invisible IconButton with the `info` Octicon in `fgColor-muted`, named "About" plus the title for screen readers.
- A tap opens a BottomSheet titled `title` with the `children` as 16px text and a "Got it" button (`closeLabel`).

## Do not

- Hide anything people need to finish the task. If it matters, write it on the screen as a caption.
- Use more than one per row, or an info button with a title that only repeats the label.
