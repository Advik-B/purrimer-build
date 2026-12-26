# Sound

Purrimer makes sound the way it moves: rarely, softly and only when it helps. The components play their own cues, so most apps need three things from this page: an in-app setting, the handful of moments only the app can know about, and the list of what stays silent.

Every cue is synthesised live by `components/bundle.js`. There are no audio files to load.

## Two sound designs

The theme pair picks the sounds, not light or dark, so going from day to night never changes what people hear.

- **Blanc and Noir** stay out of the way. A cue plays only where a finger hides the threshold, where something finished or needs you while you look elsewhere, and as a soft click for choosing. The voice is **Hush**: one soft tick, one soft note, never a tune, 7dB under the other pair.
- **Latte and Mocha** have a personality. **Felt**, a soft mallet on felted keys, carries anything with meaning. **Paper**, a pencil tick, carries the small mechanical moments.

In Latte and Mocha every cue has a sleepy and a playful reading and follows the nearest `data-motion`. Error, warning and notify are calm in both. Everything pitched sits on D major pentatonic, so cues that overlap still agree.

## The cues

"App" means the component cannot know the moment happened, so the app plays it.

| Cue | When | Blanc, Noir | Latte, Mocha | Played by |
| --- | --- | --- | --- | --- |
| `toggle-on`, `toggle-off` | A switch crosses over, by tap or drag | Silent | Felt | Toggle |
| `check`, `uncheck` | A choice is made or cleared | Hush | Felt | Checkbox, Radio, ChipGroup; Select and ComboBox in Latte and Mocha only |
| `segment` | The selection moves; pitch climbs with position | Hush | Felt | SegmentedControl, Tabs; BottomNav in Latte and Mocha only |
| `detent` | One step along a range | Hush | Paper | Slider, WheelPicker, Carousel, ReorderList, a HoldMenu release; SpinBox in Latte and Mocha only |
| `end` | The first or last step | Hush | Paper | The same controls, and ImageViewer at full zoom |
| `armed` | A drag passes the point where letting go commits | Hush | Paper | ListItem, Banner, BottomSheet, MobileScreen, MobileNavigator, ImageViewer |
| `hold` | A hold menu opens | Hush | Felt | HoldMenu, FAB |
| `pickup` | A row lifts | Hush | Felt | ReorderList |
| `drop` | A row settles | Silent | Felt | ReorderList |
| `commit` | Something slides out | Silent | Felt | ListItem, Banner, Snackbar |
| `land` | A total someone just changed finishes counting | Silent | Felt | CountUp |
| `copy` | Copy turns to Copied | Silent | Paper | Swap with `cue="copy"` |
| `remove` | A chip or row is removed | Silent | Felt | App |
| `undo` | Undo is pressed | Silent | Felt | Snackbar with `cue: "undo"` on its action |
| `success` | Progress reaches 100%, a save or a merge | Hush | Felt | ProgressBar; App for saves |
| `celebrate` | A milestone, the last item in a list | Silent | Felt | Burst |
| `error` | A field turns invalid, a critical Banner appears | Hush | Felt | TextField, Textarea, Banner |
| `warning` | A conflict, an expiring session | Hush | Felt | Banner with `cue="warning"`, or App |
| `notify` | Something arrived while people were elsewhere | Hush | Felt | App |
| `type` | A key in a text field | Off until asked for | Off until asked for | Any text field, once typing sounds are on |

## What stays silent

- **Button presses, and anything opening or closing.** Dialogs, menus and sheets already have motion, and a sound there plays hundreds of times a day. No cue exists for them in any theme; do not add one.
- **Changes people can see, in Blanc and Noir.** If the finger is not covering it and nobody looked away, it needs no sound.
- **Typing, by default.** It fires more often than everything else together. Offer it as its own switch, off, so the people who hear it chose it.
- **Page load.** Nothing sounds before the first tap or key press, and first counts never land.
- **Fields being typed in.** A field that turns invalid mid-word stays quiet; the error sounds on submit or on leaving the field.

## Playing a cue yourself

```js
const P = window.Purrimer;

P.sound.play("notify");
P.sound.play("success", { seen: true });
P.sound.play("remove", { el: rowElement });
```

- `seen: true` says people can already see the result, so Blanc and Noir keep it silent. Use it for a save that shows its own check mark.
- `el` is the element the cue belongs to. It decides the theme pair, the motion kind and whether the region is muted. Without it, the last thing people touched decides.
- `step` moves the pitch of `segment` and `detent` with a position, from 0.

`play` returns `false` when the cue stays silent. The same outcome within 400ms plays once, so a failed form with four invalid fields and a Banner makes one sound.

Four components take a `cue` prop, and so does a Snackbar's action. `null` turns off the default.

```js
h(P.Swap, { swapKey: copied, cue: copied ? "copy" : null }, copied ? "Copied" : "Copy link")
h(P.Snackbar, { open, message: "Archived.", action: { label: "Undo", cue: "undo", onClick: restore } })
h(P.Banner, { variant: "warning", cue: "warning" }, "Your session ends in two minutes.")
h(P.ProgressBar, { value, cue: null, "aria-label": "Loading" })
```

Give a ProgressBar `cue={null}` when it fills on page load or on a loop.

## Settings

Sound needs its own setting in the app, next to motion but separate from it. Reduced motion does not mute anything, because people who turn motion off may lean on sound more.

```js
const [sound, setSound] = P.useSound();

h(P.Toggle, { "aria-label": "Sounds", checked: sound.enabled, onChange: on => setSound({ enabled: on }) })
h(P.Toggle, { "aria-label": "Typing sounds", checked: sound.typing, onChange: on => setSound({ typing: on }) })
```

- `enabled` (default `true`), `typing` (default `false`) and `volume` (0 to 1, default 0.8). Outside React, use `P.sound.set({ enabled: false })` and `P.sound.get()`.
- Settings last until the page closes. Save them with the app's other preferences and pass them back with `P.sound.set` on start.
- `data-sound="off"` on `html` or any region mutes what is inside it, the way `data-motion` sets motion there. `data-sound="on"` inside it turns sound back on.

**Never** let a sound carry meaning alone. Every cue pairs with something visible: an error with its message, a notification with its badge.
