Slides side by side on scroll snap, with a page marker that follows the scroll one to one.

## Use it for

- A few featured cards or photos people flick through: three to seven slides.
- Media inside a screen, such as the photos of a listing.

## How it works

- The track is a native scroll container with `scroll-snap-type: x mandatory`, so the finger, momentum and snapping are the browser's own. With `peek`, each slide leaves the edge of the next one showing.
- The marker under the track follows the scroll: the current dot stretches into a 20px mauve pill and hands over to the next one as the slide moves, not after it lands.
- The phone ticks as each slide takes over, and gives the firmer end tick at the first and last slide.
- `onChange(index)` fires as the slide changes. A new `index` from outside scrolls there.
- With a mouse, dragging the track pages it the way a finger would.

## Props

`children` or `items` (the slides), `index`, `defaultIndex`, `onChange`, `peek`, `controls` (false hides the arrows and marker), `height`, `labels`, and `aria-label` (required).

## Accessibility

The carousel is a region named by `aria-label`, and each slide a group named "2 of 5". The previous and next buttons are 44px. At the first slide Previous fades out, and at the last slide Next does, each keeping its space so the marker stays put; if the button that hides had focus, focus moves to the other one. With the track focused, Left and Right move a slide, Home and End jump to the ends. Nothing moves on its own.

## Do not

- Auto-advance the slides.
- Hide anything people need behind the second slide; put it on the screen.
- Use a carousel for a list people need to compare; use a list.
