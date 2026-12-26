# Skeleton

Placeholder shapes that hold the layout while content loads, with a slow sunbeam or a sleepy breath.

**The consumer provides** a shape that matches the content to come: `variant` (`text`, `block`, `circle`), `width` and `height`. Optional: `lines` (text only; the last line is 60% wide), `effect` (`sunbeam`, default, or `snore`), `className`, `style`.

**Use**
- Fill `bgColor-neutral-muted`; `text` is a 12px pill, `block` uses `borderRadius-large`, `circle` is round for avatars.
- Mark the loading region with `aria-busy="true"`; skeletons are hidden from screen readers.
- Sunbeam is a blurred solid band, not a gradient. Playful runs it faster.

**Don't** mix skeletons and spinners in one region, or keep a skeleton up after an error (show the error).
