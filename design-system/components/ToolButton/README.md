# ToolButton

A compact button for toolbars, with an optional menu: Qt's QToolButton.

**Qt mapping.** `toolButtonStyle` → `buttonStyle` (`iconOnly`, `textOnly`, `textBesideIcon`, `textUnderIcon`), `checkable`/`checked` (`toggled` → `onToggle`), `autoRaise` (default true; false gives the default Button look), `popupMode` (`menuButton`, the default, a split arrow; `instant`; `delayed`, a press and hold), `setMenu` → `menu` (QMenu items), `arrowType` → `arrow` (`up`, `down`, `left`, `right`), `clicked` → `onClick`.

**The consumer provides** `label` (the text, and the accessible name for `iconOnly`) and usually `icon`. Optional: `size`, `toolTip`, `onMenuSelect(item, index)`, `disabled`.

**Use**
- Raised on hover with `control-transparent-bgColor-hover`, `borderRadius-medium`, icons in `fgColor-muted`. Checked buttons take `bgColor-accent-muted` with `fgColor-accent`.
- The menu is a QMenu overlay (see Menu) under the button.

**Don't** use a ToolButton outside a toolbar or a dense header (Button or IconButton), or rely on an icon alone for an action people rarely use.
