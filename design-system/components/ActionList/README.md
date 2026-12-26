# ActionList

A vertical list of interactive rows: navigation, selection and menu items, the backbone of Primer's NavList, ActionMenu and SelectPanel.

**The consumer provides** `items`: objects with `label`, and optionally `description`, `leadingVisual`, `trailingVisual` (an icon name or text such as a shortcut), `current` (the page you are on), `selected` (true or false for a checkable item), `variant: "danger"`, `disabled`, `onSelect`. Insert `{ group: "Heading" }` for a group heading and `{ divider: true }` for a rule.

**Use**
- Items are 32px tall, 8px padding, `borderRadius-medium`, `text-body-medium`.
- Hover uses `control-transparent-bgColor-hover`; the current item uses `control-transparent-bgColor-selected` at weight 600 plus a 4px mauve indicator pill (`bgColor-accent-emphasis`) at its left edge.
- Descriptions sit under the label in `fgColor-muted` at 12/16.
- Danger items use `fgColor-danger` and fill `bgColor-danger-muted` on hover. Keep them last, after a divider.

**Don't** mix checkable and plain items in one group, put more than one current item in a list, or style the current item with a card-style left border.
