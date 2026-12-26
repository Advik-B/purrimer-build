# CodeEditor

A code editor and viewer with syntax highlighting, line numbers and a current-line band: Qt's QPlainTextEdit set up as in Qt's Code Editor example.

**Qt mapping.** `plainText` → `value`/`defaultValue`, `textChanged` → `onChange(text)`, `readOnly`, `lineWrapMode` → `wrap` (and `onWrapChange` to control it), `tabStopDistance` → `tabSize` (4), the line number area → `lineNumbers` (default true) and `startLineNumber`, `highlightCurrentLine` is built in, extra selections → `highlightLines` (line numbers to mark).

**The consumer provides** `value`/`onChange` or `defaultValue`, a `language` and a `filename` (or `aria-label`). Languages: `javascript` (`js`, `ts`, `jsx`, `tsx`), `rust`, `python`, `go`, `c` (also `cpp`, `java`, `kotlin`, `csharp`), `lua`, `shell` (`bash`), `json`, `css`, `html` (`xml`), `toml`, `yaml`, `sql`, `diff` and `plain`. Optional: `height`, `maxHeight`, `placeholder`, `insertSpaces` (default true), `header: false`, `copyButton`, `wrapToggle`, `actions` (extra ToolButtons in the header).

**Use**
- A `bgColor-inset` well with a hairline and `borderRadius-large`, under a `bgColor-muted` header that shows the file name in `mono`, a language Label, and ToolButtons to wrap lines and copy. Code is `text-code-block` (Mona Sans Mono 13/20) with ligatures off.
- Tokens take Purrimer's role colours, so each theme carries its own palette: keywords `fgColor-accent`, strings `fgColor-success`, numbers and constants `fgColor-severe`, functions `fgColor-info`, types `fgColor-attention`, properties `fgColor-done`, comments `fgColor-muted` italic. In Blanc and Noir they become quiet ink stains, as the README asks.
- The gutter is `fgColor-muted` behind a `borderColor-muted` rule. The current line lifts to `bgColor-default`; `highlightLines` wash with `bgColor-accent-muted`; diff lines tint with the success and danger muted fills.
- Editing is a native textarea laid exactly over the highlighted text, so selection, undo, spell-check-free typing and input methods all behave as usual. Tab and Shift+Tab indent and outdent (a whole selection too), Enter keeps the indentation and adds a level after an opening bracket, Ctrl+/ toggles line comments. Escape, then Tab, moves focus out, so the editor never traps keyboard users; the hint is announced to screen readers.
- `readOnly` turns it into a code viewer: text stays selectable and the copy button stays.

**Don't** use it for prose (Textarea), for a single inline token (`pm-code`), or for files of many thousands of lines; it highlights the whole text on every change.
