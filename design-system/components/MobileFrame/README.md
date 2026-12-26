# MobileFrame

A phone-sized viewport (390 by 844 with a status bar and home indicator) for mockups and previews of mobile screens.

**The consumer provides** the screen as `children`, usually one `MobileScreen`. `width`, `height` and `time` change the device; `statusBar={false}` and `homeIndicator={false}` hide the chrome. Give it an `aria-label` when it stands alone in a page.

**Use**
- Use it whenever a mobile screen is shown inside a desktop page: a design canvas, a component preview, a pitch. It sets `data-density="touch"`, fakes the safe areas (no top inset under the status bar, 21px at the bottom) and keeps BottomSheet and Snackbar inside the frame.
- The frame is a flat screen: `bgColor-default`, a `borderColor-default` hairline, `shadow-floating-large`, corners at twice `borderRadius-xlarge`. No bezel, notch or device art.
- Show two or three frames side by side for a flow; keep them the same size.

**Don't** ship it in a real app: a real mobile page renders `MobileScreen` straight into `body`. Don't scale it below 320px wide; check narrow layouts by changing `width` instead.
