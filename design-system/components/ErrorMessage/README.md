# ErrorMessage

Shows queued error or debug messages, each of which people can silence: Qt's QErrorMessage.

**Qt mapping.** `showMessage` → `message` (each new value is queued) or `messages`, the "Show this message again" checkbox, `onClose` when the queue empties.

**Use** for developer-facing warnings in tools. A silenced message is skipped for the rest of the session. The subtitle counts what is still waiting.

**Don't** route user-facing errors through it; they get a MessageBox or a Banner that says what to do next.
