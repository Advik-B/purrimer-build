# Burst

Celebration particles from the centre of whatever it wraps: confetti when playful, drifting motes when sleepy.

**The consumer provides** the element to celebrate as children, and changes `fire` to any new value to burst. Optional: `variant` (`confetti`, `motes`, `ring`, `rain`), `count`, `spread`, `originX` and `originY` (0 to 1), `onMount`, `kind`, `as`, `className`. It plays `celebrate`; `cue={null}` keeps it silent.

**Use**
- Particles are circles, rounded squares and short bars in the role emphasis colours. Never emoji, sparkles or stars.
- Fire it once per achievement: a merged pull request, a finished checklist, a milestone.
- `Purrimer.motion.burst(element)` or `useBurst()` does the same without a wrapper; `rain` covers the viewport.
- Reduced motion shows nothing in sleepy and motes in playful.

**Don't** burst on routine actions, more than once a minute, or near an error.
