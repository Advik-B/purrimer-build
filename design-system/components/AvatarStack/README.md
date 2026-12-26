# AvatarStack

A compact group of overlapping Avatars for the people on an item, Primer's stack: the first avatar on top, the rest tucked behind it.

**The consumer provides** `people` (names, or Avatar props such as `{ name, src }`), `max` (default 4) and `size` (default 20, Primer's size).

**Use**
- Each avatar after the first slides 60% behind the one before, leaving 8px of it visible at 20px, with a 1px `bgColor-default` ring to separate them.
- On hover or keyboard focus the stack spreads out over 200ms with 4px gaps, so every face can be read. Initials on tucked avatars stay hidden until then, since a sliver of a letter reads as noise.
- People past `max` collapse into a "+N" avatar in `bgColor-neutral-muted` and `fgColor-muted`.

**Don't** use a stack where names matter more than presence (list the names), or mix square and round avatars in one stack.
