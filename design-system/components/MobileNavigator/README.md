A stack of screens for a phone app: pushed screens slide in from the edge, tabs crossfade, a swipe from the left edge goes back, and marked elements travel between screens.

## Use it for

- The root of a mobile app or prototype. Put it inside `MobileFrame` for mockups, or straight in the page for a real app.
- Drilling down (inbox, thread, person) and switching between three to five sections with a BottomNav.

## How it works

- `screens` maps a name to a component. Each screen gets `nav`, `params` and `active`, and renders its own `MobileScreen`. `useNavigator()` returns the same `nav` anywhere inside a screen.
- `nav.push(name, params)` slides the new screen in from the right; the old one shifts 30% the same way and dims. `nav.pop()` reverses it. `nav.replace`, `nav.popToRoot` and `nav.switchTab` cover the rest.
- `tabs` gives each section its own stack and renders the BottomNav. Switching tabs crossfades, and each tab keeps its stack and scroll position. Tapping the current tab returns to its root, or scrolls back to the top when already there.
- Requests made while a transition runs wait their turn, so a double tap never pushes twice.

## Edge swipe back

The pushed screen follows the finger one to one from the leading 20px (`mobile-edge-width`). A back mark rides along and fills once 35% of the width is crossed, with one tick. Release past that point, or flick, and the screen goes back; release earlier and it settles where it was. A vertical drag is left to scrolling.

Every gesture has another way: the AppBar back button (`onBack: nav.pop`), Alt+Left, and with `history` the browser or Android back button.

## Shared elements

Give the element the same `data-shared` key on both screens and push with `{ shared: true }` (pop with `{ shared: true }` to send it back). Where the browser has `document.startViewTransition`, the element morphs between its two places while the screens crossfade. Elsewhere it glides there with a measured transform. Keys must be unique within a screen.

## Motion

Pushes and pops use `duration-sleepy-screen` on `easing-sleepy-enter`. Inside `data-motion="playful"` they use `duration-playful-screen` on `easing-playful-snap`, quick and with no overshoot past the screen edge. Tab crossfades take `duration-screen-fade`. Under `prefers-reduced-motion` every transition becomes a `duration-reduced` fade; the edge swipe still follows the finger.

## Accessibility

Covered screens and hidden tabs are `inert`. After a push, focus moves to the new screen's title. After a pop, it returns to the control that opened the screen.

## Do not

- Nest navigators. Use a BottomSheet for a short task on top of a screen.
- Put a BottomNav inside the screens when `tabs` is set; the navigator draws it.
