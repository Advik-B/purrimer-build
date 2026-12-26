# SearchBar

A full-width search field for the top of a mobile screen, with a clear button and a Cancel action.

**The consumer provides** `value` and `onChange` (or `defaultValue`), `placeholder` (default "Search"), `onSubmit`, `onCancel`, and `cancel`: `"focus"` (default, Cancel shows while the field is focused or filled), `"always"` or `"never"`. Give it an `aria-label` when the placeholder does not say what is searched.

**Use**
- Place it directly under the AppBar, or at the top of a BottomSheet with a long list. It sits in the 16px gutter.
- The field is 44px with a `control-borderColor-rest` hairline, `shadow-inset` and squircle corners; text is 16px so iOS does not zoom. The keyboard shows a Search key.
- The clear button appears once there is text; Cancel (in `fgColor-accent`, weight 600) clears the field and closes the keyboard.

**Don't** put the SearchBar inside the AppBar row, or use it as a filter for fewer than ten items (use a ChipGroup).
