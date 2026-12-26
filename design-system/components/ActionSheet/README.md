A menu in a bottom sheet: 48px rows with icon tiles and descriptions, submenus one level in, and a Cancel button within thumb reach.

## Use it for

- Overflow actions on a phone: the `kebab-horizontal` AppBar action, a long press on a card's menu button, a Share button. Menu and ActionMenu become action sheets inside a touch scope.

## How it looks

- Rows are `text-mobile-body` with a 32px squircle tile holding the Octicon in `fgColor-muted` on `bgColor-neutral-muted`, and an optional description in `text-mobile-supporting`.
- Checkable and radio rows show a check in `fgColor-accent`; a row with `items` shows a chevron and opens its submenu in place, with a Back row at the top. Dividers and `group` headings work as in Menu.
- Danger rows use `fgColor-danger` with a `bgColor-danger-muted` tile. Put them last.
- Choosing a row ticks, runs it and closes the sheet (`closeOnSelect={false}` keeps it open). The scrim, a drag down, Escape and Cancel close it without choosing.

## Props

`open`, `onClose(reason)`, `items` (MenuItem or ActionListItem shape), `onSelect(item, index)`, `title`, `description`, `cancelLabel` (`false` hides Cancel), `backLabel`, `inline`.

## Accessibility

Rows are `menuitem`, `menuitemcheckbox` or `menuitemradio` in a `menu`; the sheet is a `dialog` that takes focus and returns it on close.
