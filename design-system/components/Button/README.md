# Button

Primer's button in four variants (`default`, `primary`, `invisible`, `danger`) and three sizes, softened to `borderRadius-medium`.

**The consumer provides** a 1 to 3 word, verb-first label in sentence case ("Create branch"), an `onClick`, and optionally `leadingVisual` / `trailingVisual` (an Octicon name) and `count` (renders a CounterLabel inside).

**Props.** `variant`: `default` | `primary` | `invisible` | `danger`. `size`: `small` (28px) | `medium` (32px) | `large` (40px). `block` stretches it full width. All native button props pass through.

**Use**
- `primary` (`button-primary-bgColor-rest`, mauve) for the single most important action in a view. At most one per view.
- `default` (`button-default-bgColor-rest` with a hairline and `shadow-resting-xsmall`) for everything else.
- `invisible` for toolbar and inline actions where a border would add noise.
- `danger` for destructive actions; it reads as red text and fills with `bgColor-danger-emphasis` on hover. Confirm destructive actions in a Dialog.

**States.** Hover steps the fill (`*-hover`), press uses `*-active`, focus shows the 2px `focus-outlineColor` ring. Disabled uses `bgColor-disabled` and `fgColor-disabled`; prefer an enabled button that explains itself over a disabled one.

**Don't** use title case, end a label with punctuation, put two primary buttons side by side or make a button pill-shaped.

**Contrast.** The primary label is `fgColor-onEmphasis`: white on mauve in Latte (5.4:1), near-black on Mocha's pastel mauve (9.2:1).
