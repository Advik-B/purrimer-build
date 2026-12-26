# ProgressDialog

Shows progress of a long task, with a way to cancel: Qt's QProgressDialog.

**Qt mapping.** `labelText`, `value`, `minimum`/`maximum` (equal values mean busy, as in Qt), `cancelButtonText` (`null` hides the button), `canceled` → `onCancel`, `minimumDuration` (ms before it appears; 0 shows it at once), `autoClose` (default true).

**Use** a small Dialog with a ProgressBar and the percentage in `fgColor-muted`. Say what is happening and how far along: "Uploading 3 of 8 files".

**Don't** show one for work under a couple of seconds, or block the window when the task could run in the background (a StatusBar message or Banner).
