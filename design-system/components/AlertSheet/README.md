A short decision in a bottom sheet: a title with an optional status icon, a message, and full-width buttons with the accepting one last.

## Use it for

- Confirmations and warnings on a phone: delete, discard, sign out. MessageBox, InputDialog, ProgressDialog and ErrorMessage turn into alert sheets inside a touch scope, so most apps never call AlertSheet directly.

## How it looks

- The title is `text-mobile-title` with a 32px squircle icon tile in the role's muted fill: `information` in info, `warning` in attention, `critical` in danger, `question` in accent, or any Octicon with a `tone`.
- The message is 16px. Buttons stack full width: help and reset first, then destructive and rejecting buttons, and the accepting button last, nearest the thumb. The default button is primary; a destructive one is danger.
- It enters and leaves like any BottomSheet. A sheet with a field rises above the on-screen keyboard.

## Props

`open`, `onClose`, `title`, `description`, `icon`, `tone`, `children`, and either `buttons` (DialogButtonBox buttons) with `onButton(name, role)` and `defaultButton`, or your own `actions`. `dismissible={false}` keeps it open until a button is pressed. `inline` draws it in place for docs.

## Do not

- Use it for more than one question, or for long forms; push a screen instead.
- Put the destructive button last. A destructive action that can be undone is better as an Undo Snackbar than a confirmation.
