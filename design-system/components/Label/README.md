# Label

Primer's outlined label: a small pill with a hairline border for metadata and issue labels.

**The consumer provides** a short sentence-case word or two and a `variant`: `default`, `primary`, `accent`, `success`, `attention`, `severe`, `danger`, `done`, `info`. `size: "large"` makes it 24px instead of 20px.

**Use**
- Text is 12px at weight 600; the border is the role's `borderColor-*-emphasis` and the text its `fgColor-*`. `default` uses `borderColor-default` and `fgColor-muted`.
- Use outlined Labels for metadata that sits next to text (visibility, version, "Beta"). Use a filled Chip for categories people scan for.

**Don't** fill a Label, use it as a button, or set it in uppercase.
