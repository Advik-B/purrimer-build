# SegmentedControl

Switches one value of the current view (preview vs code, list vs board), Primer's segmented control on a 10px track.

**The consumer provides** `items` (strings, or `{ label, icon?, iconOnly? }`), an `aria-label`, and either `selectedIndex` with `onChange`, or `defaultSelectedIndex`.

**Use**
- The track is `controlTrack-bgColor-rest`, `borderRadius-medium`, `base-size-4` padding, 32px (or 28px small) tall. The selected button sits inside at `borderRadius-small` so the corners nest.
- Latte: the selected button is `controlKnob-bgColor-rest` with a `control-borderColor-rest` hairline and `shadow-resting-xsmall`. Mocha: it fills with `bgColor-accent-emphasis` and `fgColor-onEmphasis` so it stays obvious on a dark track.
- Two to five items. Icon-only items need `iconOnly: true` and a `label` for their accessible name.

**Don't** use it for navigation between pages, or for more than five options (use a Select).

## On a phone

Inside a touch scope the control is 44px tall (36px small) with 16px labels on a `bgColor-muted` track, and the selection is a squircle thumb that moves rather than jumps.

- **Tap** a segment: the thumb slides there with the motion kind's settle, and the phone ticks.
- **Drag** the selected segment: the thumb compresses slightly, follows the finger one to one and ticks at each segment it crosses; release selects the segment under it. Dragging from a segment that is not selected does nothing, so a sloppy tap never changes two things.
- Light themes draw the thumb in `bgColor-default` with a hairline; Noir and Mocha fill it with `bgColor-accent-emphasis` and `fgColor-onEmphasis`, as on the desktop. The label under the thumb takes the thumb's ink while it moves.
- It is a `radiogroup`: arrow keys move the selection, Home and End jump to the ends.
