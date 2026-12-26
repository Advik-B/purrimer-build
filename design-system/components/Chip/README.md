# Chip

A filled pastel tag from Sleepy Cat, for categories and soft status that people scan for.

**The consumer provides** a short sentence-case word, a `tone` (`neutral`, `accent`, `success`, `attention`, `severe`, `danger`, `done`, `info`), and for status a `leadingVisual` Octicon.

**Use**
- 24px tall, `borderRadius-full`, 12px at weight 600. The fill is the role's `bgColor-*-muted` and the text its `fgColor-*` (at least 5.0:1 in both themes). Neutral uses `bgColor-neutral-muted` and `fgColor-default`.
- When a chip shows state, add an Octicon and a word; never rely on the hue.
- There is no dot variant. A coloured dot followed by a word ("• Live", "• Online") reads as a livestream badge, and one of them is enough to make a whole screen look generated. Use it only for something that is literally a livestream, and build it there, not as a Chip.

**Don't** use emoji in chips, set them in uppercase, or put a pulsing or coloured dot in front of the word.
