# StatusBar

The line along the bottom of a window: Qt's QStatusBar.

**Qt mapping.** `showMessage` → `message` (announced politely), `addWidget` → children, `addPermanentWidget` → `permanent`, `sizeGripEnabled` → `sizeGrip` (with `onResize(dx, dy)`).

**Use** 28px of `text-body-small` in `fgColor-muted` on `bgColor-muted`; permanent widgets sit on the right behind a `borderColor-default` hairline. Keep messages to a short sentence fragment ("Saved 2 minutes ago").

**Don't** put errors only in the status bar; they belong in a Banner or MessageBox.
