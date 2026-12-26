Scroll-snap wheels for picking from an ordered set on a phone: one column for a list, several for the parts of a time or date.

## Use it for

- Ordered values people roll through: hours and minutes, a day and month, a size, a short list of named options.
- Inside a BottomSheet with a Done button. DateTimeEdit uses it, and so does Select with `picker="wheel"`.

## How it works

- Each column is a native scroll container with `scroll-snap-type: y mandatory`, five 44px rows tall. The row on the centre band is the value; rows fade towards the edges.
- Scrolling follows the finger one to one, momentum included, and the browser's snap settles the wheel. The phone ticks as each row reaches the band, and gives the firmer end tick at the first and last row.
- `onChange(value)` fires as the value changes. A new `value` from outside rolls the wheel there.
- A tap on a row rolls it to the band. With a mouse, the scroll wheel turns it.

## Props

`columns: [{ options, value, onChange, label, width?, align? }]`, or `options`, `value` and `onChange` for a single column. Options are strings or `{ value, label }`.

## Accessibility

Each column is a `spinbutton` named by its `label`, with the chosen row as its value text. Up and Down step, Page Up and Page Down move five rows, Home and End jump to the ends.

## Do not

- Use a wheel for more than a few hundred rows; use a SearchBar and a list.
- Commit a wheel's value without a Done button when people roll past values to reach the one they want.
