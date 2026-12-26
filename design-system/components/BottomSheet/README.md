# BottomSheet

A sheet that slides up from the bottom of the screen: the mobile home for menus, choices, short forms and confirmations.

**The consumer provides** `open`, `onClose`, a `title` (or an `aria-label`), the content as `children` and optional `description`, `actions` (Buttons, stacked full width) and `size`: `"auto"` (default, fits its content), `"half"` or `"full"`. `dismissible={false}` turns off dragging, the scrim tap and Escape; `grabber={false}` hides the handle.

**Use**
- The sheet is `overlay-bgColor` with a hairline, `shadow-floating-large` and `borderRadius-xlarge` top corners, on an `overlay-backdrop-bgColor` scrim. It stops at 640px wide and centres on tablets.
- It closes by dragging the handle down, tapping the scrim or pressing Escape. While dragged it follows the finger and its scrim thins; past 96px the phone ticks and releasing closes it, earlier it springs back. It enters in `duration-slow` on `easing-sleepy-enter` and leaves in `duration-sleepy-exit`; with reduced motion it only fades.
- An ActionList placed straight in the body runs edge to edge. For a long list, put a SearchBar first.
- Actions stack full width with the accepting Button last, closest to the thumb. A destructive confirmation pairs a default Cancel with a danger Button.
- Focus moves into the sheet on open and back to the trigger on close.

**Don't** stack a sheet on a sheet, put tabs inside one, or use it for content people read for a long time (push a screen instead).
