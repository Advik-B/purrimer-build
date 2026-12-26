# ListWidget

A widget for a short list: the next few tasks, events or messages.

**The consumer provides** `items`: `{ label, meta?, leading?, done?, key? }`, and optionally `maxItems`, `emptyText`, plus every Widget prop. Defaults to `size="medium"`; it shows three rows in small and medium, seven in large, and writes "2 more" at the right of the header when items are cut.

**Use**
- Rows are 14/20 with a 16px leading Octicon in `fgColor-muted`, `meta` (a time, a count) at 12/16 on the right in tabular digits, and `borderColor-muted` dividers.
- `done` rows strike the label through in `fgColor-muted` and show a `check-circle` in `fgColor-success`; screen readers hear "done".
- The empty state is one short sentence: "Nothing due today."
- The whole widget opens the list in the app; rows are not separate links.

**Don't** use `tone="accent"` for a list, mix several kinds of item, or wrap row text: shorten it.
