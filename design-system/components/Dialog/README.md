# Dialog

A modal surface for focused tasks and confirmations, built on Primer's overlay dialog: header, body and footer.

**The consumer provides** `title`, optional `subtitle`, `children` (the body), `footer` (Buttons, primary last), `onClose`, and `width`: `small` (320px), `medium` (480px, default) or `large` (640px). `inline: true` renders it without the backdrop (for previews and docs).

**Use**
- `overlay-bgColor`, a `borderColor-default` hairline, `borderRadius-large`, `shadow-floating-large`, over an `overlay-backdrop-bgColor` scrim.
- The header is at least 48px tall with 8px padding (16px on the left) and a `borderColor-default` rule beneath. The title is Quicksand at 16/24 weight 600 (Primer sets 14px; Quicksand stays at 16px or more); the subtitle is 12/16 `fgColor-muted`. The close button is an invisible IconButton.
- The body has 16px padding. The footer has no rule: buttons sit right-aligned with 8px gaps, padded 0 16px 16px.
- Escape, the close button and a click on the scrim call `onClose`. Move focus into the dialog when it opens and back to the trigger when it closes.
- Destructive confirmations put a `danger` Button last and name the thing being destroyed.

**Don't** open a dialog from a dialog, use one for information that fits in a Banner, or hide the close button.

## On a phone

Inside a touch scope a Dialog is a BottomSheet: the title and subtitle in the sheet head, the body below, and the footer under a hairline with its buttons stacked full width (a DialogButtonBox stacks itself, accepting button last). The scrim, a drag down and Escape call `onClose`; without `onClose` the sheet stays until a button closes it. `width="large"` gives a full-height sheet. For a plain confirmation, use MessageBox, which becomes an AlertSheet.
