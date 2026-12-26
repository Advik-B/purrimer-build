# ActionMenu

A Button that opens an overlay holding an ActionList: Primer's menu.

**The consumer provides** `label` (the anchor button's text) or `icon` plus `label` (an IconButton anchor, with `label` as its accessible name), `items` in ActionList's shape, and `onSelect(item, index)`. `closeOnSelect` defaults to true.

**Use**
- Open, the anchor and the overlay are one shape, not a button with a card under it. The anchor takes `overlay-bgColor` and the `borderColor-default` hairline whatever its variant, drops its bottom corners, and flares into the overlay's top edge with a concave fillet of `borderRadius-medium`. The overlay starts flush under it with a square top-left corner and `borderRadius-large` everywhere else, and the whole outline casts one shadow.
- The overlay is 192 to 320px wide and always at least the anchor's width plus room for the fillet. It unrolls downward from the anchor; under reduced motion it fades.
- Escape and a click outside close it; focus returns to the anchor.
- Use the kebab IconButton anchor for row-level overflow menus.

**Don't** give the open anchor its own fill, shadow or press animation (it breaks the single shape), nest menus more than one level, put form fields in a menu, or open a menu on hover.

## On a phone

Inside a touch scope the anchor is a 44px Button with a `triangle-down`, and `touchMenu` picks the menu it opens:

- **Sheet**, the default: a tap opens an ActionSheet titled with the label, Cancel at the bottom. It takes any number of items, labels first.
- **Hold**, an opt-in (`touchMenu="hold"`): the items become a stacked HoldMenu on the button. A tap opens it for tapping; a press, slide and release picks in one move. Use it for two to six items people pick often, each with an icon that reads on its own (items without one get a dot). Past six items it falls back to the sheet.
