# AppBar

The top bar of a mobile screen: a back or menu button, the screen title and up to two icon actions.

**The consumer provides** `title`, and optionally `subtitle`, `onBack` (renders a chevron-left Back button, label from `backLabel`), `leading` (any element, such as a menu IconButton) and `actions`: up to three `{ icon, label, onClick }` entries or elements. `size="large"` puts the title on its own row; `bordered={false}` drops the bottom hairline.

**Use**
- 56px tall (`mobile-appBar-height`), `bgColor-default`, a `borderColor-default` hairline underneath. The title is `text-mobile-title` (Quicksand 18/24) and truncates; the subtitle is 12px `fgColor-muted`.
- Actions are invisible 44px IconButtons with 24px Octicons in `fgColor-default`. Keep two actions and put the rest behind a `kebab-horizontal` action that opens a BottomSheet.
- Large titles (`text-mobile-largeTitle`, 28/36) are for top-level screens reached from the BottomNav; pushed screens use the small bar with `onBack`. A large bar without a back or menu button has no top row: its actions sit on the title line, at the right edge, and the title starts 8px under the status bar. With a back button, the top row is one touch target (44px) tall and holds the back button and the actions.
- The title is the screen's `h1`.

**Don't** put text buttons, search fields or tabs in the bar row. Put a SearchBar or ChipGroup directly under it, and tabs in the body.
