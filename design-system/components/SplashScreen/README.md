# SplashScreen

The card shown while an app starts: Qt's QSplashScreen.

**Qt mapping.** the pixmap → `logo`, `title`, `subtitle`, `showMessage` → `message` (with `alignment`: `bottomLeft`, `bottomCenter`, `bottomRight`), an added progress bar → `progress` (0 to 100, or `true` for indeterminate), `spinner`.

**Use**
- An overlay card at `borderRadius-xlarge` with `shadow-floating-large`, the title in `text-title-large`, and an optional `script` greeting in Playwrite (`text-script`), one per screen. Without `inline` it centres over a `bgColor-inset` layer.
- Messages are short and end with an ellipsis while work continues ("Loading your workspace…").

**Don't** show a splash for anything that loads in under a second.
