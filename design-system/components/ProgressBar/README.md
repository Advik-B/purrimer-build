# ProgressBar

Shows how far along a task is, or that it is moving when the end is unknown.

**The consumer provides** `aria-label` and `value` (0 to 100), or no value for indeterminate. Optional: `size` (`small` 5px, `medium` 8px default, `large` 10px), `tone` (`accent` default, `success`), `kind`, `className`.

**Use**
- The bar is `bgColor-accent-emphasis` (or `bgColor-success-emphasis` when done) on a `bgColor-neutral-muted` track, fully rounded.
- Width changes ease on the kind's curve: sleepy drifts, playful springs.
- Indeterminate bars prowl: a segment crosses the track, slowly in sleepy.
- Reaching 100 plays `success`. Pass `cue={null}` when the bar fills on page load or on a loop.
- Pair it with a sentence: "Uploading 3 of 8 files".

**Don't** let a determinate bar go backwards or jump to 100% before the work is done.
