# SpinBox

A number field with stepper buttons: Qt's QSpinBox, and QDoubleSpinBox when `decimals` is set.

**Qt mapping.** `minimum`/`maximum` → `min`/`max`, `singleStep` → `step`, `decimals`, `prefix`, `suffix`, `wrapping`, `specialValueText`, `valueChanged` → `onChange(number)`.

**The consumer provides** `label` (or `aria-label`), `value`/`onChange` or `defaultValue`, and the range. Optional: `caption`, `size`, `disabled`, `readOnly`, `name`.

**Use**
- The field is a TextField input (32px, `control-borderColor-rest`, `shadow-inset`, `borderRadius-medium`) with a 22px stepper column inside its right edge, split by a `borderColor-muted` hairline. Digits are tabular.
- Arrow keys step by `step`, Page Up and Page Down by ten steps; holding a stepper button repeats and speeds up. Typed values commit on Enter or blur and snap into range.
- `specialValueText` names the minimum ("Never", "Auto"); the steppers disable at the ends unless `wrapping` is on.

**Don't** use a SpinBox for ranges wider than a few hundred steps people drag through (Slider), or for codes and IDs that only look numeric (TextField).

## On a phone

Inside a touch scope SpinBox becomes a stepper: two 44px squircle buttons with minus and plus around the figure in the `numeric` family at 20px.

- A tap steps once. Holding a button repeats after `duration-hold`, faster each time (from 360ms down to 40ms between steps), and after ten repeats each step moves ten times as far. Release stops it at once.
- The phone gives the firmer end tick when the value reaches `min` or `max`; the button there disables unless `wrapping` is on.
- Tap the figure to type: it opens the numeric keyboard (`inputmode`) and commits on Done or blur. Arrow keys step. The figure is the `spinbutton`.
