A photo on a dark stage that people pinch or double-tap to zoom, drag to look around, and drag down to close.

## Use it for

- Opening a photo or picture full screen from a thumbnail, an attachment or a carousel.
- One image at a time. For a set, change `src` as people pick another thumbnail.

## How it works

- **Pinch:** the image scales with the fingers, and the point between them stays under them. Past 1x or `maxScale` (4x) it resists and springs back on release; reaching the top tick gives the firmer end tick.
- **Double-tap:** zooms to 2.5x around the tapped point, or back to fit when zoomed.
- **Drag when zoomed:** pans one to one, resisting past the edges and settling back inside them on release.
- **Drag down at fit:** the image follows the finger, shrinks a little and the backdrop thins. Past 96px the close button fills and the phone ticks; release, or a flick, closes. Release earlier and it settles back.
- On a desktop, Ctrl and the wheel, or a trackpad pinch, zoom around the pointer; the wheel pans when zoomed.
- The stage is always dark, in every theme, and has its own tokens rather than borrowing a theme: `media-stage-bgColor` behind the picture (true black in Blanc and Noir, Mocha crust in Latte and Mocha), `media-stage-fgColor` for the caption and zoom level, `media-stage-control-*` for the round buttons and their armed state, `media-stage-bar-bgColor` for the flat bar under the caption and `media-stage-focus-outlineColor` for the focus ring. Tune the stage there, never by setting `data-theme` on the viewer.
- Opening fades the stage in and grows the image from 96%; closing fades out.

## Props

`src`, `alt`, `caption`, `open`, `onClose`, `inline` (drawn in place, for docs), `maxScale`, `labels`.

## Accessibility

The viewer is a modal dialog named by `alt`, and focus moves to Close when it opens and back to the thumbnail when it closes. The zoom out and zoom in buttons sit at the bottom with the zoom level between them. With the stage focused, Plus and Minus zoom, 0 fits, the arrow keys pan and Escape closes.

## Do not

- Use the viewer for images people need to edit or crop.
- Leave out `alt`; the viewer is named by it.
