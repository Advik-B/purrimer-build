# DialogButtonBox

Lays out a dialog's buttons by role: Qt's QDialogButtonBox.

**Qt mapping.** `standardButtons` → `buttons`, a list of Qt's names (`ok`, `open`, `save`, `saveAll`, `cancel`, `close`, `discard`, `apply`, `reset`, `restoreDefaults`, `help`, `yes`, `yesToAll`, `no`, `noToAll`, `abort`, `retry`, `ignore`) or custom `{ name, label, role, variant, onClick, disabled }`. `clicked` → `onClicked(name, role)`, `accepted`/`rejected` → `onAccepted`/`onRejected`, `orientation`, `centerButtons`.

**Use**
- Purrimer's own order, not a platform's: help and reset roles sit on the left; the rest sit on the right in the order destructive, no, reject, apply, yes, accept, so the accepting button is always last.
- The first accept or yes button becomes `primary` (or the one named in `defaultButton`); destructive buttons are `danger`. Labels are sentence case ("Restore defaults", "Yes to all").

**Don't** put two primary buttons in one box or reorder buttons per platform.

## On a phone

Inside a touch scope the buttons stack full width at 44px, top to bottom in the same order as on the desktop: help, reset, destructive, no, reject, apply, yes, accept. The accepting button is always last, nearest the thumb. `orientation` and `centerButtons` are ignored there.
