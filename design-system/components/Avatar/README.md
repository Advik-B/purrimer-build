# Avatar

A person's or organisation's picture, with an initials fallback in a soft role tint.

**The consumer provides** `name` (always; it is the accessible label and drives the fallback), optional `src`, `size` in px (16, 20, 24, 28, 32, 40, 48 or 64; default 32) and `square: true` for organisations and bots.

**Use** people are `borderRadius-full`; organisations are `borderRadius-medium` at 28px and up and `borderRadius-small` at 24px and under. Fallback initials use Quicksand at weight 600 on a role `*-muted` fill picked from the name, so the same person keeps the same colour. A 1px `borderColor-default` ring keeps light photos from melting into the page.

**AvatarStack** groups up to `max` avatars (default 4) at 20px with the first on top; see AvatarStack.

**Don't** use avatars as decoration without a name, or mix square and round avatars in one stack.
