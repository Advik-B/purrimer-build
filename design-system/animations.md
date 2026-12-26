# Animations

Purrimer moves in two ways. **Sleepy** is how the product moves all day: slow, drifting, never overshooting, like a cat stretching on a warm windowsill. **Playful** is how it moves when something good happens: quick, springy, a little bouncy, like the same cat hearing the treat bag. Every animation in the library has both personalities, under one name.

## Choosing a kind

**Sleepy is the default.** Everything is sleepy unless a surface opts into playful. You never write `data-motion="sleepy"` except to calm a region inside a playful one.

**Playful is for moments, not places.** Use it where the reader has just done something worth noticing, or is meeting the product for the first time:

- Success and completion: a merged pull request, a finished upload, a goal reached, the last item in a checklist.
- Empty states and greetings: "No open pull requests. Enjoy the quiet."
- Onboarding, first runs, release notes and changelog highlights.
- Celebrations: achievements, streaks, milestones.
- Play-adjacent surfaces: reactions, stickers, avatars joining a call.

**Never playful:** destructive confirmations, errors that block work, billing and security settings, dense tables and lists people scan all day, anything shown more than a few times an hour. Errors stay sleepy even inside a playful region: wrap them in `data-motion="sleepy"`.

**Set the kind as a scope.** Put `data-motion="playful"` on any element, or wrap React in `MotionScope kind="playful"`. Everything inside follows it; the closest scope wins, so a sleepy scope inside a playful one is calm again. Scopes cost nothing: they only change CSS variables.

```html
<section data-motion="playful" class="empty-state">
  <div class="pm-m pm-m-land">…</div>
  <p class="pm-m pm-m-rise" style="--pm-m-i: 1">No open pull requests. Enjoy the quiet.</p>
</section>
```

```jsx
<MotionScope kind="playful">
  <Motion name="land"><EmptyStateArt /></Motion>
  <Motion name="rise" index={1}>No open pull requests. Enjoy the quiet.</Motion>
</MotionScope>
```

## What makes each kind

| | Sleepy | Playful |
| --- | --- | --- |
| Entrances | `duration-sleepy-short` 400ms, `duration-sleepy-medium` 600ms, `duration-sleepy-long` 900ms | `duration-playful-short` 380ms, `duration-playful-medium` 560ms, `duration-playful-long` 800ms |
| Exits | `duration-sleepy-exit` 320ms on `easing-sleepy-exit` | `duration-playful-exit` 240ms on `easing-playful-exit`, with a wind-up |
| Curve | `easing-sleepy-enter`: a long soft settle, no overshoot | `easing-playful-spring` (12% overshoot) and `easing-playful-bounce` (27%, two wobbles) |
| Travel | 8px, 24px for slides | 18px, 56px for slides |
| Scale | from 96% | from 50% |
| Rotation | 2 degrees | 9 degrees |
| Blur | entrances clear a 6px blur | no blur |
| Squash and stretch | none | 120% by 80% on landings, taps and jumps |
| Attention | one cycle of `duration-sleepy-attention` (1.2s) | two cycles of `duration-playful-attention` (640ms) |
| Ambient loops | one breath per `duration-sleepy-loop` (4s) | one beat per `duration-playful-loop` (1.4s) |
| Stagger | `duration-sleepy-stagger` 90ms | `duration-playful-stagger` 45ms |
| Controls | Purrimer's calm chrome: no scale, no bounce | a 95% press on Button, Checkbox and Radio, a springy check, a stretching Toggle handle |

Chrome timings stay shared: `duration-fast` (120ms) for hover and press fills, `duration-base` (200ms) for overlays and the Toggle, `duration-slow` (360ms) for Dialogs without a kind, all on `easing-standard`.

## Using the library

**CSS.** Add `pm-m` and one animation class. The class plays once on insertion and holds its end state.

```html
<div class="pm-m pm-m-rise">Saved to drafts.</div>
<div class="pm-m pm-m-ear-twitch pm-m-hover">Notifications</div>
<span class="pm-m pm-m-heartbeat"><svg class="octicon">…</svg></span> Merging…
<ul class="pm-m-stagger"><li class="pm-m pm-m-row">…</li><li class="pm-m pm-m-row">…</li></ul>
```

Modifiers, all on the same element: `pm-m-loop` repeats forever, `pm-m-once` forces one play, `pm-m-hover` plays on hover and keyboard focus only, `pm-m-paused` holds the first frame, `pm-m-alternate` ping-pongs a loop, and `pm-m-scroll` drives an entrance by scroll position where the browser supports `animation-timeline`. Per-element variables: `--pm-m-duration`, `--pm-m-easing`, `--pm-m-delay`, `--pm-m-i` (stagger index, multiplied by the kind's stagger), `--pm-m-origin` (for menus), `--pm-m-flash` (the wash colour of warm-spot and highlight, `bgColor-attention-muted` by default) and `--pm-m-shadow` (the resting shadow bask grows from). `pm-m-stagger` on a parent numbers its children for you; from the thirteenth on they arrive together.

**React.** `Motion` plays one catalog animation on its element; `trigger` is `mount`, `inView`, `hover` or `manual`, and changing `replay` plays it again. `Presence` keeps a child mounted until its exit finishes; `Stagger` staggers its children; `Swap` crossfades when a key changes; `Collapse` opens to and from auto height. See each component's guideline.

```jsx
<Presence show={open} enter="dialog" exit="dialog-out"><Dialog … /></Presence>
<Stagger name="row" as="ul" itemAs="li">{rows}</Stagger>
<Swap swapKey={copied}>{copied ? "Copied" : "Copy"}</Swap>
<Motion name="hiss" trigger="manual" play={invalid} replay={attempts}><TextField … /></Motion>
```

**Plain JavaScript.** `Purrimer.motion.play(el, "perk-up")` plays an animation and resolves when it ends; exits keep their end state, everything else cleans up. `Purrimer.motion.burst(el)` celebrates from an element. `Purrimer.motion.flip(list, () => reorder())` glides `[data-flip-key]` children to their new places. `Purrimer.motion.transition(() => render())` wraps a DOM change in a View Transition using the page choreography. `Purrimer.motion.catalog` lists every entry below.

**Hooks.** `useMotion()` returns a ref and a `play(name)` function. `useMotionKind()` and `useReducedMotion()` read the scope. `useInView(ref)`, `useFlip(ref)`, `useBurst()`. `useTilt(ref)` (lean-in: the element tilts toward the pointer) and `useMagnet(ref)` (curious: it drifts toward the pointer) are for large hero cards only, never controls.

## Catalog

Each animation is named for what a cat would be doing. The same class behaves sleepy or playful depending on its scope.

### Enter

Entrances play on insertion and hold their end state. Pair each with the exit named beside it in its row.

| Class | The cat | Use it for | Sleepy | Playful | Exit |
| --- | --- | --- | --- | --- | --- |
| `pm-m-wake` | Eyes open after a nap. | Content that appears in place: a panel's body, a loaded image, a tooltip. | A slow fade with a soft blur clearing over 600ms. | A quick fade, no blur, done in about half the time. | `doze` |
| `pm-m-rise` | Gets up from the cushion. | The default entrance for cards, rows, Banners and form sections. | Drifts up 8px out of a soft blur, no overshoot. | Springs up 18px and overshoots a touch before settling. | `lie-down` |
| `pm-m-hop-down` | Hops down from a shelf. | Things that come from above: a notification bar, a sticky header, a dropdown hint. | Settles down 8px out of a blur. | Drops 18px and springs past its spot. | `hop-up` |
| `pm-m-slink-left` | Slinks in from the left. | Side panels, the next step of a wizard going back, items arriving from a start-side source. | Glides 24px from the start side. | Darts 56px and springs into place. | `slink-out-left` |
| `pm-m-slink-right` | Slinks in from the right. | Toasts, the next step of a wizard, items arriving from an end-side source. | Glides 24px from the end side. | Darts 56px and springs into place. | `slink-out-right` |
| `pm-m-pounce` | Pounces on a toy. | Small things that deserve a moment: a new badge, an avatar joining, a success icon. | Grows from 96% with no overshoot. | Grows from 50% with a two-wobble bounce. | `tuck` |
| `pm-m-land` | Lands on all four paws. | Hero objects dropping into a layout: an achievement, a dropped file, an empty-state illustration. | Floats down from 24px above. | Falls under gravity, squashes on contact, rebounds once. | `tuck` |
| `pm-m-uncurl` | Uncurls from a ball. | Rounded things: avatars, icon tiles, chips that appear from a gesture. | Turns 4 degrees and grows from 96%. | Spins in 18 degrees from half size with a spring. | `curl-up` |
| `pm-m-roll-over` | Rolls over to show its belly. | Revealing the other side: a flipped card, a confirmation replacing a form. | Tips forward 14 degrees in perspective. | Flips 63 degrees and springs flat. | `doze` |
| `pm-m-unfurl` | Stretches out after sleep. | Content that opens downward: menus, accordions, inline forms. | A clip opens top to bottom over 600ms. | The clip springs open past its edge and settles. | `furl` |
| `pm-m-peek` | Peeks over the edge of the sofa. | Things that come up from a fixed edge: a bottom bar, a snackbar, a quick-reply row. | Rises from behind its own bottom edge, slowly. | Pops up from behind the edge and overshoots. | `duck` |
| `pm-m-open-eyes` | Opens its eyes wide. | Thin elements: dividers, progress rails, a status line appearing. | Opens vertically from a sliver over 400ms. | Snaps open with a little spring. | `close-eyes` |
| `pm-m-emerge` | Emerges from under a blanket. | Large surfaces and images: a page hero, a preview, a background illustration. | Comes into focus from a heavy blur over 900ms. | A light blur and a spring from 104%. | `slip-away` |
| `pm-m-tumble` | Tumbles in, paws over tail. | Rare, joyful arrivals: a sticker, a reward token. Never for chrome. | Rolls in 60 degrees from the start side. | A full turn from 84px away, spring at the end. | `scamper` |

### Exit

Exits are shorter than entrances and hold their end state, so remove the element on animationend or use Presence.

| Class | The cat | Use it for | Sleepy | Playful |
| --- | --- | --- | --- | --- |
| `pm-m-doze` | Dozes off. | The default exit: tooltips, panels, anything that disappears in place. | Fades into a soft blur over 320ms. | A 240ms fade with a slight wind-up. |
| `pm-m-lie-down` | Lies back down. | The mirror of rise: dismissing cards, Banners and rows. | Sinks 8px as it fades. | Lifts a hair, then drops 18px and fades. |
| `pm-m-hop-up` | Hops up onto the shelf. | Things that leave upward: a notification bar, a header hiding on scroll. | Lifts 8px as it fades. | Dips first, then leaps 18px away. |
| `pm-m-slink-out-left` | Slinks off to the left. | The previous step of a flow, a swiped-away row. | Glides 24px toward the start side. | Winds up, then darts 56px off. |
| `pm-m-slink-out-right` | Slinks off to the right. | Dismissed toasts, rows archived to the end side. | Glides 24px toward the end side. | Winds up, then darts 56px off. |
| `pm-m-tuck` | Tucks its paws in. | The mirror of pounce: removing a badge, a chip, a reaction. | Shrinks to 96% as it fades. | Swells slightly, then shrinks to half. |
| `pm-m-curl-up` | Curls up to sleep. | The mirror of uncurl: avatars leaving, icon tiles removed. | Turns 4 degrees and shrinks a little. | Winds back, then spins 18 degrees into half size. |
| `pm-m-furl` | Folds back into a loaf. | The mirror of unfurl: closing menus, collapsing inline forms. | The clip closes bottom to top. | A small wind-up, then the clip snaps shut. |
| `pm-m-duck` | Ducks behind the sofa. | The mirror of peek: bottom bars and snackbars leaving. | Sinks behind its bottom edge. | Pops up a hair, then drops out of sight. |
| `pm-m-close-eyes` | Closes its eyes. | The mirror of open-eyes: thin rails and dividers going away. | Narrows to a sliver and fades. | Squints, then shuts quickly. |
| `pm-m-slip-away` | Slips away unnoticed. | The mirror of emerge: large surfaces and images leaving. | Melts into a heavy blur. | A light blur and a quick shrink. |
| `pm-m-scamper` | Scampers off. | Rare, joyful exits: a completed task card, a sticker leaving. Never for chrome. | A small hop, then an unhurried slide away. | A hop, a wind-up and a dash 168px off. |

### Attention

Start and end at rest. Sleepy plays once; playful plays twice. Add pm-m-hover to play only on hover and focus.

| Class | The cat | Use it for | Sleepy | Playful |
| --- | --- | --- | --- | --- |
| `pm-m-ear-twitch` | An ear twitches at a sound. | Something changed and is worth a glance: a new notification bell, an updated count. | One 2-degree flick, then stillness. | Two 9-degree flicks. |
| `pm-m-tail-swish` | The tail swishes side to side. | Gentle invitation to interact: a feature tip, a draggable handle. | A slow 3-degree sway. | Two quick 13-degree swishes. |
| `pm-m-head-tilt` | Tilts its head, curious. | A question or an unclear state: a help icon, a field asking for input. | Tilts 4 degrees, holds, returns. | Tilts 18 degrees, holds, springs back. |
| `pm-m-paw-tap` | Taps you with a paw. | Nudging toward the next action: an unclicked primary button, a pending step. | Two 2px taps. | Two squashy taps, twice. |
| `pm-m-perk-up` | Perks up at the treat bag. | Highlighting something new or chosen: a newly added row, a selected plan. | Lifts 3px and grows 3%. | Lifts 7px, grows 14%, settles with a bounce. |
| `pm-m-slow-blink` | The slow blink of trust. | A quiet are-you-still-there: an idle session, a waiting draft. | Dims twice over 1.8 seconds. | Two quick blinks. |
| `pm-m-hiss` | A small hiss. | Errors on a single control: a wrong password, an invalid field. Always with a message. | A slow 2px sway. | A crisp 5px shake. |
| `pm-m-startle` | Jumps at a cucumber. | Warnings that need a look now: a conflict, an expiring session. | Lifts 8px and settles. | Jumps 18px with stretch and squash. |
| `pm-m-purr` | A contented purr. | Something is working on your behalf: a syncing icon, a merge in progress. | A faint tremble. | A clear buzz. |
| `pm-m-knead` | Kneads a soft blanket. | Rhythmic background work: a drop zone accepting files, a busy avatar. | A slow left-right press. | Two deeper presses. |
| `pm-m-bask` | Basks in a sunbeam. | Soft highlight of a surface: the card a link points to, a focused search result. | A 4px mauve halo swells and fades. | A 9px halo, twice. |
| `pm-m-meow` | A meow you can see. | Locating something on screen: a newly enabled button, a feature you just turned on. | One ring expands to 130% and fades. | Two rings to 170%. |
| `pm-m-bat` | Bats at a dangling string. | A playful wobble for an item that was just moved or nudged. | A small decaying wobble. | A wide wobble that decays four times. |
| `pm-m-pre-pounce` | The hip wiggle before a pounce. | Anticipation right before something happens: a countdown ending, a drag about to drop. | A slight shuffle and crouch. | A full wiggle, crouch and hop. |

### Feedback

Responses to something the reader just did, on an element already on screen.

| Class | The cat | Use it for | Sleepy | Playful |
| --- | --- | --- | --- | --- |
| `pm-m-nod` | A small approving nod. | Success on an element already on screen: a saved field, a confirmed row. | Dips 2px and returns. | Dips 5px and bounces back. |
| `pm-m-head-shake` | A head shake: not that. | Refusal: pressing a locked action, dropping an unsupported file. Say why in words. | A small turn left and right. | A clear no, four beats. |
| `pm-m-scratch` | Draws a scratch mark. | Drawing strokes: a check mark, an underline, a signature, a chart line. Give shapes pathLength="100". | Draws over 900ms, easing in. | Draws over 800ms and overshoots slightly. |
| `pm-m-hop` | A small hop. | A value changed: a CounterLabel going up, a cart count, a vote. | Lifts 3px. | Lifts 7px and grows 14%. |
| `pm-m-warm-spot` | A warm spot on the sofa. | Showing where a change landed: a row just edited, a field just autofilled. | An amber wash fades over 1.4 seconds. | The same wash, faster. |
| `pm-m-heartbeat` | A heartbeat under the fur. | An icon that needs a gentle nudge while something is pending: a bell with unread items, a merge icon while merging. Never a pulsing dot or a live badge. Loops by default. | A double beat every 2 seconds. | A stronger double beat every 0.7 seconds. |

### Ambient

Decorative loops for illustrations and empty states. They run forever and stop under reduced motion.

| Class | The cat | Use it for | Sleepy | Playful |
| --- | --- | --- | --- | --- |
| `pm-m-breathe` | Breathing while asleep. | A resting illustration or a hero object that should feel alive. | Grows 1.5% over 4 seconds and back. | Grows 5% every 1.4 seconds. |
| `pm-m-daydream` | Daydreaming, floating. | Floating decorations in empty states and onboarding. | Floats 4px over 4 seconds. | Bobs 9px every 1.4 seconds. |
| `pm-m-meander` | Meanders around the room. | A decoration that wanders sideways behind content. | Drifts 5px either way over 6 seconds. | Wanders 11px every 2.6 seconds. |
| `pm-m-hammock` | Swings in a hammock. | Things hanging from a top edge: a tag, a lantern, a hanging sign. | Swings 2 degrees over 6 seconds. | Swings 9 degrees every 2.6 seconds. |
| `pm-m-firefly` | Watches fireflies. | Small dots and lights in an illustration. | Glows unevenly over 4 seconds. | Flickers every 1.4 seconds. |
| `pm-m-moth` | Chases a moth in circles. | A small object orbiting a point. | Circles a 6px orbit over 6 seconds. | Circles a 13px orbit every 2.6 seconds. |
| `pm-m-turn-around` | Turns around before lying down. | Slow, constant rotation of a decorative shape. | One turn every 6 seconds. | One turn every 2.6 seconds. |

### Loading

The keyframes behind the loading components. Prefer the components; use the classes for custom shapes.

| Class | The cat | Use it for | Sleepy | Playful |
| --- | --- | --- | --- | --- |
| `pm-m-chase` | Chases its own tail. | Rotation for spinners. Prefer the Spinner component. | One turn every 1.6 seconds with a steady arc. | One turn every 0.84 seconds, the arc stretching and shrinking. |
| `pm-m-snore` | Snores softly. | Pulsing placeholders. Prefer Skeleton effect="snore". | Dims to 50% over 4 seconds. | Dims every 1.4 seconds. |
| `pm-m-prowl` | Prowls along the windowsill. | Indeterminate progress. Prefer ProgressBar indeterminate. | A segment crosses in 2.4 seconds. | A springy segment crosses in 0.84 seconds. |
| `pm-m-yarn-roll` | Rolls a ball of yarn. | A large, friendly waiting state: an upload page, a first-run setup. | Rolls 14px either way over 6 seconds. | Rolls 34px with full turns every 2.6 seconds. |

### Choreography presets

One class per surface. The keyframes change with the kind, so the same code is calm in a settings page and bouncy in a celebration.

| Class | The cat | Use it for | Sleepy | Playful |
| --- | --- | --- | --- | --- |
| `pm-m-dialog` | Comes to sit beside you. | Dialogs opening. Pair with backdrop. | Uses rise: a blur-clear drift up. | Uses pounce: a bounce from half size. |
| `pm-m-dialog-out` | Wanders back to bed. | Dialogs closing. Pair with backdrop-out. | Uses lie-down. | Uses tuck with a wind-up. |
| `pm-m-backdrop` | The room dims for a nap. | The scrim behind a Dialog or sheet. | Fades in over 400ms. | Fades in over 380ms. |
| `pm-m-backdrop-out` | The lights come back on. | The scrim leaving. | Fades out over 320ms. | Fades out over 240ms. |
| `pm-m-menu` | Reaches out a paw. | Menus and popovers. Set --pm-m-origin to the anchor corner. ActionMenu overlays already follow the kind. | Fades in from 98% and 3px higher. | Springs from 75% at its corner. |
| `pm-m-menu-out` | Pulls the paw back. | Menus and popovers closing. | The reverse, over 320ms. | The reverse, over 240ms. |
| `pm-m-toast` | Strolls into the room. | Toasts and snackbars arriving. | Uses rise. | Uses slink-right with a spring. |
| `pm-m-toast-out` | Strolls back out. | Toasts leaving. | Uses doze. | Uses slink-out-right. |
| `pm-m-sheet` | Slides across the floorboards. | Side sheets and drawers from the end edge. | Glides in on the move curve. | Springs in past its edge. |
| `pm-m-sheet-out` | Slides back out. | Side sheets closing. | Glides out over 320ms. | Winds up and leaves over 240ms. |
| `pm-m-page` | Walks into a new room. | Route and page changes; also used by motion.transition(). | Rises 12px out of a blur over 900ms. | Rises 27px with a spring over 800ms. |
| `pm-m-page-out` | Leaves the old room. | The outgoing page. | Uses doze. | Uses doze with a wind-up. |
| `pm-m-row` | Joins the line at the food bowl. | A row inserted into a list or table. | Settles 4px down from 99%. | Springs down from 88%. |
| `pm-m-row-out` | Leaves the line. | A row removed. Use Presence with collapse to close the gap. | Uses tuck. | Uses tuck with a wind-up. |
| `pm-m-tab-next` | Pads forward. | A tab panel replaced by one to its right. | Slides 8px in from the end side. | Slides 18px and springs. |
| `pm-m-tab-prev` | Pads back. | A tab panel replaced by one to its left. | Slides 8px in from the start side. | Slides 18px and springs. |
| `pm-m-success` | Looks pleased with itself. | Success on any visible element, one class for both kinds. | Uses nod. | Uses perk-up. |
| `pm-m-error` | Flattens its ears. | Errors on any visible element. | Uses hiss at sleepy strength. | Uses hiss at playful strength. |
| `pm-m-notify` | Hears the can opener. | Something new arrived on a visible element. | Uses ear-twitch once. | Uses ear-twitch twice. |

### Hover and press

Transitions, not keyframes: add the class alone, without pm-m.

| Class | The cat | Use it for | Sleepy | Playful |
| --- | --- | --- | --- | --- |
| `pm-m-lift` | Stands up to be petted. | Interactive cards and tiles on hover and focus. Not for dense controls. | Lifts 1px and deepens the shadow. | Lifts 4px with a spring. |
| `pm-m-squish` | A squishy paw pad. | Press feedback on large tappable surfaces: cards, tiles, big targets. | Presses to 98.5%. | Presses to 94% and springs back. |
| `pm-m-stalk` | Stalks forward. | A trailing arrow or chevron that leans toward where the link goes. | The last icon moves 3px. | The last icon springs 6px. |
| `pm-m-underline` | Draws a line with a claw. | Links in prose or navigation that draw their underline on hover. | Draws over 400ms. | Draws with a small spring. |
| `pm-m-chevron` | Turns its head. | Disclosure chevrons. Rotates when an ancestor has aria-expanded="true". | Turns over 400ms. | Turns with a spring. |
| `pm-m-highlight` | Marks its territory. | A marker sweep behind words that matter in a sentence. | Sweeps an amber wash over 900ms. | Springs the sweep over 800ms. |

## Components

- **Spinner** (`chase`): a rotating arc in `fgColor-accent` on a `borderColor-default` track; 16, 32 or 64px. Playful stretches the arc as it spins.
- **LoadingDots**: `steps`, three dots stepping in turn, for short waits inside a control; `snooze`, three bubbles drifting up, for waiting on a person ("Mona is typing").
- **Skeleton**: `text`, `block` and `circle` placeholders on `bgColor-neutral-muted`, with `sunbeam` (a soft light sweeps across) or `snore` (the placeholder breathes). No gradients: the light is a blurred solid band.
- **ProgressBar** (`prowl` when indeterminate): an 8px `bgColor-accent-emphasis` bar on `bgColor-neutral-muted`; width changes ease on the kind's curve, so playful progress springs.
- **CountUp**: `count` ticks a number to its target (sleepy eases out over 900ms, playful springs past it and settles); `roll` rolls each digit like an odometer, right digit first.
- **Typewriter**: types text with a mauve caret; sleepy types 62ms a character and pauses on punctuation, playful types 28ms with a little jitter.
- **TextReveal**: by `word` or `letter` with any entrance (`rise` by default; `pounce` in playful reads as prancing letters), or `tangle`, where scrambled letters settle left to right.
- **Burst**: celebration particles in the role colours: circles, rounded squares and short bars. Never emoji, sparkles or stars. Playful bursts `confetti` with gravity; sleepy releases `motes`, a few specks of dust drifting up through sunlight. `ring` and full-viewport `rain` are also available.

## Choreography

Use the presets rather than hand-picking keyframes, so a surface changes personality with its scope.

- **Dialogs:** backdrop on `backdrop`, Dialog on `dialog`; close with `dialog-out` and `backdrop-out` together. The backdrop starts first and leaves last.
- **Menus and popovers:** `menu`, with `--pm-m-origin` set to the anchor corner. ActionMenu overlays already follow the kind.
- **Toasts:** `toast` in, `toast-out` out; newer toasts push older ones with `useFlip`.
- **Sheets and drawers:** `sheet` from the end edge, with `backdrop`.
- **Pages and routes:** `page` for the incoming view, or `motion.transition()` for a View Transition with the same feel. The outgoing view uses `page-out`.
- **Lists:** `row` for inserts, `row-out` with `Presence collapse` for removals so the gap closes after the row leaves, `useFlip` for reorders, `Stagger` for first load (the first 12 items are staggered; the rest arrive together after them).
- **Tabs:** `tab-next` or `tab-prev` on the incoming panel by direction.
- **Status on visible things:** `success`, `error` and `notify` pick the right keyframes for the kind.
- **Order.** Containers before content, content before actions; total choreography under one `duration-<kind>-long`. Exits run together, never staggered.

## Playful controls

Purrimer's rule for dense controls ("no scale or bounce") holds in sleepy. Inside a playful scope, and only there, controls get a small physical response: Button and IconButton press to 95% and spring back, Checkbox and Radio press to 95% and their mark pops with `easing-playful-pop`, the Toggle handle stretches 120% while held and springs across on `easing-playful-spring`. Fills, colours and focus rings are unchanged in both kinds.

## Reduced motion

`prefers-reduced-motion: reduce` turns playful into its sleepy twin, and sleepy into fades: every travel, scale, rotation and blur goes to zero and entrances and exits fade over `duration-reduced` (200ms). The same fallback applies inside any element with `data-motion-reduce`, or `MotionScope reduce`, so an in-app "Reduce motion" setting can switch it on. Decorative loops (`breathe`, `daydream`, `meander`, `hammock`, `firefly`, `moth`, `turn-around`, `yarn-roll`, `heartbeat`, anything with `pm-m-loop`) stop, whatever the kind. Spinner, LoadingDots, Skeleton and ProgressBar keep moving because they carry information, at sleepy speed. CountUp and Typewriter show their final value with a fade; Burst shows nothing in sleepy and motes in playful.

## Rules

- **One playful moment per screen.** If two things celebrate, neither does.
- **Blanc and Noir are sleepy.** It's highly recommended to combine the Blanc and Noir themes (`blanc`, `noir`) with sleepy motion. Playful springs, bounces and confetti fight the quiet greyscale palette; if a Blanc or Noir screen needs a celebration at all, keep it to one `motes` Burst or a sleepy `rise`.
- **Motion never carries meaning alone.** A hiss comes with an error message, a heartbeat with the word for what is pending ("Merging…"), a warm-spot with the edited value.
- **Animate transform and opacity.** Classes that use clip-path (`unfurl`, `peek`, `furl`, `duck`) or blur are for single surfaces, not long lists.
- **Exits are faster than entrances** and never staggered.
- **Do not loop attention.** `ear-twitch` once is a notification; forever is a nag. Loops are for ambient decoration and work in progress only.
- **No live dots.** A pulsing or coloured dot next to "Live", "Online" or "Active" is never used unless the thing is literally a livestream. One of them makes the whole screen look generated.
- **Animation classes own the element's `transform`.** Put them on a wrapper when the element already uses one.
- **No new curves.** Use the easing tokens; a custom curve goes in `tokens.json` first.
- **Don't** make chrome playful to make a product feel fun, bounce a destructive action, animate on every keystroke, or tie a playful animation to something that happens more than a few times an hour.
