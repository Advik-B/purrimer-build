A footer for a screen's primary action that sits at the bottom of a MobileScreen and rides above the on-screen keyboard.

## Use it for

- Form screens whose submit button belongs within thumb reach: Save, Send, Add task. Pass it as MobileScreen's `footer`.

## How it works

- At rest it sits under the scrolling body with a `borderColor-default` hairline on top, 12px padding plus the bottom safe area, and full-width Buttons.
- When the keyboard opens it reads `window.visualViewport` and moves up by exactly the height the keyboard covers, frame by frame as the keyboard slides, so it never trails the keyboard. The screen body gains the same room at the bottom (`--pm-kb`) so the focused field can scroll into view above it.
- On Android with `interactive-widget=resizes-content` the layout already shrinks; the footer then measures no cover and stays where it is.

## Do not

- Put more than two buttons in it, or use it on a screen with a BottomNav; the keyboard hides the navigation anyway.
- Add your own bottom padding for the keyboard or the home indicator.
