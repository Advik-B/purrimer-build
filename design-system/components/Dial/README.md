# Dial

A rotary control: Qt's QDial.

**Qt mapping.** `minimum`/`maximum`, `singleStep` → `step`, `pageStep`, `wrapping` (a full turn instead of 300 degrees), `notchesVisible`, `notchTarget`, `valueChanged` → `onChange`.

**The consumer provides** `label` or `aria-label` and `value`/`onChange` or `defaultValue`. Optional: `size` (px, default 64), `disabled`.

**Use**
- The face is `control-bgColor-rest`, the same surface as an input, with a `control-borderColor-rest` hairline; the arc behind it is `controlTrack-bgColor-rest`, the value arc `bgColor-accent-emphasis`, and the pointer dot `fgColor-accent`, which reads on the face in every theme. Notches are `borderColor-emphasis`.
- Drag around the centre or use the arrow keys. Pair it with a readout (an LCDNumber or text) when the value matters.

**Don't** use a Dial in forms or dense UI; it belongs in tools that imitate hardware (audio, colour, lighting).
