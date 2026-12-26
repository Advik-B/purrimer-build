# UnderlineNav

Page-level navigation between sibling views (a repository's Code, Issues, Pull requests), with a mauve underline on the current item.

**The consumer provides** `items`: `{ label, href, icon?, count?, current? }` and an `aria-label` for the `nav`. Exactly one item is `current`.

**Use**
- The bar is `control-xlarge-size` (48px) tall with 16px side padding, 8px between items and a `borderColor-default` rule beneath.
- Each item fills the bar's height; its label sits in a 28px area with 8px padding and `borderRadius-medium` that takes `control-transparent-bgColor-hover` on hover.
- The current item is weight 600 with a `borderWidth-thick` underline across the item's full width in `bgColor-accent-emphasis`, covering the bar's rule (Primer uses coral; Purrimer uses mauve).
- Counts render as CounterLabels.

**Don't** use UnderlineNav to switch a value or filter (use SegmentedControl) or to switch panels inside a card (use Tabs).
