# Slider

Picks a value from a continuous range by dragging: Qt's QSlider.

**Qt mapping.** `orientation`, `minimum`/`maximum` → `min`/`max`, `singleStep` → `step`, `pageStep`, `tickPosition` (`none`, `above`, `below`, `both`; vertical uses `left`/`right`), `tickInterval`, `valueChanged` → `onChange`, `sliderReleased` → `onRelease`.

**The consumer provides** `label` or `aria-label`, `value`/`onChange` or `defaultValue`. Optional: `length` (px), `valueText(value)` for screen readers, `disabled`.

**Use**
- The track is 4px `controlTrack-bgColor-rest`, the filled part `bgColor-accent-emphasis`, the 16px thumb a squircle (a true superellipse via `corner-shape: squircle`, `borderRadius-small` where that is unsupported) in `controlKnob-bgColor-rest` with a `control-borderColor-rest` ring and `shadow-resting-small`. Hover and drag turn the ring to `borderColor-accent-emphasis`; nothing scales.
- Ticks are 1px `borderColor-emphasis` marks. Arrow keys step, Page keys page, Home and End jump.
- Show the value next to it in text when it matters ("40%").

**Don't** use a Slider when people need an exact number (SpinBox), or for two to five named choices (SegmentedControl).

## On a phone

Inside a touch scope, and whenever `range` or `marks` is set, Slider uses its touch design.

- **Thumb.** A 28px squircle in `controlKnob-bgColor-rest` with a `control-borderColor-rest` ring, inside a 44px hit area. It grows to 1.2 times its size the moment a finger lands and settles back on release with the motion kind.
- **Track.** A 6px `controlTrack-bgColor-rest` rail with a `bgColor-accent-emphasis` fill. The thumb and fill follow the finger one to one. On release the thumb settles onto the nearest step with `--pm-settle-*`.
- **Value bubble.** `bgColor-emphasis` with `fgColor-onEmphasis`, 14px numeric figures, above the thumb while it is held or focused from the keyboard. The value also sits beside the label (`showValue`).
- **Detents.** Named `marks` show their labels under the track; the thumb snaps to a mark once the finger comes within 10px of it. With `step` and no more than 20 steps, every step is a detent with a dot on the rail. The phone ticks as the thumb crosses a detent and gives a firmer tick at either end; long continuous ranges tick at the ends only.
- **Range.** `range` adds a second thumb; `value` is `[low, high]` and the thumbs cannot pass each other. A tap on the track moves the nearer thumb.
- **Gestures.** Pressing the thumb drags at once; pressing the track and moving sideways drags too, and a tap jumps there. A vertical move scrolls the page instead.
- **Keyboard and screen readers.** Each thumb is a `slider` with its value text. Arrow keys step, or move to the next mark; Page keys move a tenth of the range; Home and End jump to the ends.
