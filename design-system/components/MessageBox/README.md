# MessageBox

A small modal that asks a question or reports a problem: Qt's QMessageBox.

**Qt mapping.** `icon` (`information`, `warning`, `critical`, `question`), `text`, `informativeText`, `detailedText` (behind "Show details"), `standardButtons` → `buttons` (DialogButtonBox names), `defaultButton`, `escapeButton`, `setCheckBox` → `checkBox` (a label), `buttonClicked` → `onButton(name, { checkBoxChecked })`.

**Use**
- Built on Dialog at `small` width. When `title` is left out, `text` becomes the title, as Purrimer dialogs always have one. The 24px Octicon takes its role colour: `fgColor-info`, `fgColor-attention`, `fgColor-danger`, or `fgColor-accent` for questions.
- Ask a question in the title and name the outcome on the buttons ("Save", "Discard"), never "Yes" and "No" when a verb fits.

**Don't** stack message boxes or use one for success (a Banner).

## On a phone

Inside a touch scope a MessageBox is an AlertSheet: the icon in a 32px squircle tile in its role's muted fill beside the title, the text below it, then `informativeText`, a "Show details" toggle for `detailedText`, and the `checkBox`. Buttons stack full width in the desktop order, so the accepting button is last and nearest the thumb. The scrim and a drag down press `escapeButton` when there is one, else call `onClose`; with neither, the sheet stays until a button is pressed.
