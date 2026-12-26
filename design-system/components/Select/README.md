# Select

A custom single-choice listbox styled to match TextField, whose open state is the same one-piece shape as an open ActionMenu.

**The consumer provides** `label` (or `aria-label`), `options` (strings or `{ value, label, disabled }`) or `option` children, and `value`/`onChange` or `defaultValue`. Optional `placeholder`, `caption`, `name` (adds a hidden input so it submits with a form), `disabled`, `required`, `aria-invalid`.

**Why it is not a native select.** A native `<select>` opens the operating system's picker, which looks different on every browser and platform and can never join the field. Purrimer has to look the same when it is rebuilt outside HTML (a Love2D UI, a native toolkit, a game engine), so Select is drawn by the system itself, and any port draws it the same way.

**Use**
- For choosing one of six or more known options. Closed, it is 32px tall with `borderRadius-medium`, the TextField border and inset shadow, and the chevron in `fgColor-muted`.
- Open, the field and the listbox are one surface: the field takes `overlay-bgColor` and the `borderColor-default` hairline, loses its bottom corners, and the listbox continues straight down at the same width with `borderRadius-large` on its bottom corners. One shadow falls from the whole shape, the chevron turns over, and the list unrolls downward (a fade under reduced motion).
- The chosen option is weight 600 with a check; the keyboard-active option gets `control-transparent-bgColor-hover`. The list scrolls past 280px.
- Keyboard: Arrow keys open it and move, Home and End jump, Enter or Space chooses, Escape closes, typing jumps to a matching option. Focus stays on the field; screen readers follow the active option.
- `onChange` receives an event-like object, so `event.target.value` works as it did with a native select.

**Don't** use it for two to five options that fit on screen (SegmentedControl or Radio), for actions (ActionMenu), or give the open field its own fill, focus ring or shadow (it breaks the single shape).

## On a phone

Inside a touch scope the field is a 44px button drawn like a TextField, and tapping it opens a BottomSheet titled with the label. What the sheet holds depends on `picker`:

- `picker="sheet"`, the default: the options as 48px rows, the chosen one at weight 600 with a check in `fgColor-accent`. Past ten options a SearchBar filters them and the sheet goes full height. A tap chooses, ticks and closes; the scrim, a drag down or Escape closes without changing anything.
- `picker="wheel"`, an opt-in: a WheelPicker in the sheet that ticks at each row, with a Done button. The value changes only on Done. Use it only for ordered values people scroll through by feel (sizes, quantities, a short range of years), never for names or anything people would rather search. Dates and times use DateTimeEdit.

The open sheet is a `dialog`; the options are a `listbox`, and focus starts on the chosen option. `onChange` still receives the event-like object.
