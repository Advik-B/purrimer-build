# StateLabel

A solid pill that states where an issue or pull request stands, always with an Octicon and a word.

**The consumer provides** `status` (`open`, `closed`, `merged`, `draft`, `pullOpen`, `pullClosed`) and the visible text ("Open", "Merged"). `size: "small"` gives 28px instead of 32px.

**Use** 32px tall with 12px padding (28px and 8px small), a 16px Octicon, 4px gap and 14px weight-600 text at both sizes. Open fills `bgColor-success-emphasis`, closed `bgColor-danger-emphasis`, merged `bgColor-done-emphasis` (plum pink), draft `bgColor-neutral-emphasis`, all with `fgColor-onEmphasis`. One StateLabel per item, beside the title.

**Don't** use StateLabel for anything other than the lifecycle of a work item, or drop the icon.
