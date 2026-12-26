# Toggle

An on/off switch that applies immediately: Primer's ToggleSwitch, a rounded-rectangle track with a sliding handle.

**The consumer provides** an `aria-label` (or a visible label wired with `aria-labelledby`), and `checked` with `onChange(next)` or `defaultChecked`. `size: "small"` gives the 48 by 24px switch; `hideStatus` removes the "On"/"Off" text.

**Use**
- The track is 64 by 32px (48 by 24 small), `borderRadius-medium`, with 2px padding. Off is `controlTrack-bgColor-rest` with a hollow-circle glyph in `fgColor-muted`; on fills with `bgColor-accent-emphasis` and shows a bar glyph in `fgColor-onEmphasis`.
- The handle is 29 by 28px (21 by 20 small), `controlKnob-bgColor-rest`, corners nested 2px inside the track, with a `control-borderColor-rest` edge when off and `shadow-resting-xsmall`. It slides over 200ms.
- The status text sits to the left in `fgColor-default`, 14px (12px small). With the glyphs, state never depends on colour alone.

**Don't** use a Toggle inside a form that needs a Save button (use Checkbox), make the track a pill, or apply something slow without showing progress.

## On a phone

Inside a touch scope the switch is 52 by 32px (44 by 26 small) in a 44px hit area, with the same squircle track, glyphs and status text, at 16px.

- **Touch-down** stretches the knob from 28 to 34px toward the free side, so the finger feels it take hold.
- **Tap** flips it, with a tick.
- **Drag** the knob: it follows the finger along the track, the track colour flips at the midpoint and the phone ticks once; release keeps the side it is on. The click that follows a drag is swallowed. A vertical move is left to scrolling.
- When on, the knob takes `fgColor-onEmphasis` so it stays visible on the solid accent track in Noir and Mocha.
- In a ListItem's `trailing`, pass `hideStatus`; the row's headline names the setting. It stays a `switch` with Space and Enter.
