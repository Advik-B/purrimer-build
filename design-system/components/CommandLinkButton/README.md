# CommandLinkButton

A large button with a title and a description, for choosing a path: Qt's QCommandLinkButton (the Windows wizard style).

**Qt mapping.** `text` → `title`, `description`, `icon` (default `arrow-right`), `clicked` → `onClick`.

**The consumer provides** `title` (a verb phrase in sentence case) and `description` (one sentence, ending with a full stop).

**Use** two to four of them stacked in a dialog or empty state, each leading to a different outcome. The title is 16/24 weight 600 in `fgColor-accent`; hover adds a `control-transparent-bgColor-hover` fill and a `borderColor-default` hairline, and the arrow nudges 2px.

**Don't** use one alone (Button), or mix them with a primary Button for the same decision.
