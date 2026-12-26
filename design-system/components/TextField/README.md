# TextField

A labelled text input with an optional caption and validation message: Primer's FormControl and TextInput as one component.

**The consumer provides** `label` (always; it is the accessible name), the input's `value`/`onChange` or `defaultValue`, and optionally `caption`, `placeholder` (a real example of valid input), `leadingVisual`, `required`, `size`, and `validationStatus` (`error` | `success`) with a `validationMessage`.

**Use**
- Inputs are 32px (28 small, 40 large), `control-bgColor-rest`, a `control-borderColor-rest` border (3:1) with `shadow-inset`, `borderRadius-medium`.
- The label is 14px at weight 600 above the input; the caption sits below in `text-caption` and `fgColor-muted`.
- Focus draws a 2px `focus-outlineColor` ring inside the border. Invalid inputs switch the border to `borderColor-danger-emphasis` and show the message in `fgColor-danger` with an alert icon, above the caption.
- Turning invalid plays `error`, except while someone is typing in the field.
- Required fields show a red asterisk after the label.

**Don't** use the placeholder as the label, validate on every keystroke, or write "Error:" in the message. Say what to fix: "Use letters, numbers and hyphens."

## On a phone

Inside a touch scope the input is 44px with 16px text (so iOS never zooms), the label 16px above it.

- **The right keyboard.** `type` sets `inputmode` for you (`email`, `tel`, `url`, `number` as decimal, `search`); pass `inputMode` to override. Set `enterKeyHint` (`next`, `done`, `go`, `send`, `search`) so the Enter key says what happens; search fields get `search` by default. Keep `autoComplete` accurate so the keyboard can suggest.
- **Clear button.** While a filled field has focus, a 44px clear button with an `x-circle` sits at its right edge. It clears without taking focus from the field and fires `onChange` with an empty value. `clearable={false}` hides it; `clearable="always"` keeps it without focus.
- **Primary action.** Put the screen's submit button in a KeyboardFooter so it rides above the keyboard.
