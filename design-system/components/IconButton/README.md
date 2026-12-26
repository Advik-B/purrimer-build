# IconButton

A square Button that holds one Octicon and no visible label.

**The consumer provides** `icon` (an Octicon name) and an `aria-label` that says what the button does ("More options", "Close"). The label is required: without it the button has no accessible name.

**Props.** `variant` and `size` match Button; width equals height (28, 32 or 40px).

**Use** `invisible` inside rows, headers and Dialogs; `default` when the button stands alone. Pair with a tooltip when the icon is not universally understood.

**Don't** use an IconButton for the primary action of a view, or for anything a word would explain better.
