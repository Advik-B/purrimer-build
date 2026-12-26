> Primer's structure, Sleepy Cat's softness. A dense, functional product UI that still feels like a cat curled on a warm windowsill.

Purrimer takes GitHub Primer's component set, control scale, token naming and accessibility rules, and dresses them in ink on paper by default: **Blanc** by day and **Noir** by night. A Catppuccin pair adds colour where a product wants it: **Latte** for light, **Mocha** for dark, with mauve as the brand. Controls round to 10px, surfaces sit on a hairline with a faint mauve lift, and the tone of voice stays warm and unhurried.

**Building for a phone?** Purrimer's defaults are desktop defaults. For any screen under 768px wide, or any phone app, read **Mobile and widgets** (`project/mobile.md`) before you start: set `data-density="touch"` on `html`, build each screen from `MobileScreen`, `AppBar`, `BottomNav`, `ListSection` and `BottomSheet`, and leave out the desktop chrome and the Qt Widgets set. Its "Desktop to mobile" table says what replaces each desktop component.

**Building outside the browser?** Qt Widgets, Qt Quick, Avalonia and Slint, plus plain CSS, Svelte and Solid, each have a generated style layer under `exports/`; read **Platform exports** (`project/platforms.md`) for the files, names and per-platform limits.

**Changing this system?** Every change here must also go to the **purrimer-build** repository (`github.com/Advik-B/purrimer-build`). It holds a copy of all these files and ships the docs inside its packages, so its docs go stale if you stop here. After you publish a change to this system, and before you call the work done, sync the repository and push: follow "Keep purrimer-build in step" in **Platform exports** (`project/platforms.md`). This applies to every change, wording, guidelines and previews included, not only tokens. If the session cannot reach the repository, tell Advik so and list the files that still have to go there.

## Content fundamentals

**Voice.** Warm, plain and unhurried. Speak *as* the product in the first person plural ("we saved your draft") and *to* the reader in the second person ("your repositories"). Never say "the user", never "I".

**Tone.** Quiet enthusiasm. Calm when something breaks. Errors say what happened and what to do next, in one or two sentences, with no blame.

**Casing.** Sentence case for everything: headings, buttons, menu items, tabs, labels. Title Case and ALL CAPS are not used, including in eyebrow labels.

**Length.** Button labels are 1 to 3 words, verb first ("Create branch", "Merge pull request"). Headlines are 3 to 8 words. Body paragraphs are 2 to 4 sentences. In dense UI, trim harder: a list row is a noun phrase and a timestamp.

**Punctuation.** No full stop on labels, headings or buttons; helper text and Banner bodies end with one. Use real ellipses (…) only for work in progress ("Merging…"). Curly quotes in prose. Short sentence fragments are welcome in empty states and greetings.

**Emoji.** Never in UI chrome, labels, buttons or system messages. A single soft emoji (a moon, a teacup, a cat) may close a casual, human-written message such as a release note. Faces, hands, rockets and sparkles never appear.

**Examples**

> Empty state: "No open pull requests. Enjoy the quiet." (button: Create pull request)
>
> Success Banner: "Branch protected. Pushes to main now need a review."
>
> Critical Banner: "We couldn't reach the server. Your changes are saved locally; try again in a minute."
>
> Not this: "Error!!! Something went wrong 🚀 Please try again." (shouty, emoji, says nothing)
>
> Not this: "Click Here To Create A New Repository" (title case, "click here")

## Visual foundations

**Color.** Use the functional tokens, never raw hex. Text is `fgColor-default` and `fgColor-muted` on `bgColor-default`, `bgColor-muted` or `bgColor-inset`. Brand moments use mauve: `fgColor-accent` for text and links, `bgColor-accent-emphasis` for solid fills, `bgColor-accent-muted` for washes. Status always pairs a `*-muted` fill with its `fgColor-*` text, or a `*-emphasis` fill with `fgColor-onEmphasis`. Roles: `success` green, `attention` amber, `severe` peach, `danger` red, `done` plum pink, `info` sapphire. Backgrounds are lavender-warm in Latte and Mocha; neutral grey is used only in Blanc and Noir. Full-screen photos and video sit on the `media-stage-*` tokens, which are dark in every theme (true black in Blanc and Noir, Mocha crust in Latte and Mocha); never set `data-theme` on a viewer to darken it.

**Status needs a word or an icon.** Every StateLabel, Banner and Chip carries a label and, for state, an Octicon. Hue alone never carries meaning.

**No live chips.** Never use a dot-plus-word badge ("• Live", "• Online", "• Active", "• Recording"), pulsing or not, as a Chip, a Label or a bare span. The only exception is something that is literally a livestream. A single one makes a screen read as AI slop, so status uses an Octicon and a word instead (see Chip).

**Themes.** Blanc and Noir are the defaults: a page with no `data-theme` renders in Blanc, and `noir` is the dark default. Use Latte and Mocha only when a product asks for colour. Set `data-theme` on `html`: `blanc` (Blanc), `noir` (Noir), `light` (Latte) or `dark` (Mocha). In Mocha and Noir the emphasis fills are light, so `fgColor-onEmphasis` flips to near-black; never hard-code white text on a fill. In the theme list the dark pair is named Mocha Dark and Noir Night: the design system page treats a theme as dark only when its name contains "Dark" or "Night", so keep one of those words if you rename them.

**Blanc and Noir.** The same structure in greyscale: ink on near-white paper in Blanc (`#fcfcfc` ground, `#1c1c1c` text), chalk on near-black in Noir (`#111111` ground, `#ededed` text). The brand is the ink itself, not mauve: `bgColor-accent-emphasis` and primary buttons are solid black in Blanc and off-white in Noir, and `bgColor-accent-muted` is a plain grey wash. Because `fgColor-link` matches the text colour, links in Blanc and Noir are always underlined (1px, 2px on hover); the bundle does this for `.pm-link` and bare `<a>`. Status roles keep their hues, pulled down to muted, low-chroma versions so they read as quiet ink stains rather than colour; the Octicon-and-word rule matters even more here. Shadows are neutral black, never mauve. Control and button borders use `control-borderColor-rest` (`#8a8a8a` in Blanc, `#6b6b6b` in Noir) so controls stay findable without colour. Fonts, radii, spacing and components are unchanged. **It's highly recommended to combine Blanc and Noir with sleepy motion:** the slow drift suits the quiet palette, while playful springs and confetti look out of place on it, so keep `data-motion="playful"` for rare moments, or leave it out.

**Type.** Mona Sans (`sans`) carries the interface: `text-body-medium` (14/20) is the default for rows, inputs, menus and buttons (buttons at weight 600). Quicksand (`heading`) sets every title: `text-title-large` for the one page title, `text-title-medium` for sections and Dialogs, `text-title-small` for box and card headers. `text-display` is for marketing heroes only. Quicksand never goes below 16px and never above weight 600. Code is Mona Sans Mono (`mono`): `text-code-block` on `bgColor-inset`, `text-code-inline` on `bgColor-neutral-muted`. Playwrite GB S (`accent`, `text-script`) is a handwritten aside: one greeting or one word per screen, never under 16px. Figures that are the point of a block (stat tiles, KPI rows, CountUp) use JetBrains Mono (`numeric`, `text-stat-large` 40/48, `text-stat` 32/40, `text-stat-small` 20/28) at weight 500 with tabular digits and a slashed zero; Quicksand's rounded digits look soft and uneven at stat sizes. Numbers inside running text and tables stay in Mona Sans.

**Spacing.** A 4px grid. Use `stack-gap-condensed` (8px) inside groups, `stack-gap-normal` (16px) between siblings, `stack-gap-spacious` (24px) between groups. Boxes pad at `stack-padding-normal` (16px). Medium controls are `control-medium-size` (32px) tall with `control-medium-paddingInline-normal` (12px) and `control-medium-gap` (8px), exactly as Primer specifies.

**Radii.** Purrimer keeps Primer's radius roles and softens each step: Primer's 3px, 6px and 12px become 6px, 10px and 16px. Controls (Button, TextInput, Select, Textarea, ActionList items, the SegmentedControl track, the Toggle track) use `borderRadius-medium` (10px). Boxes, cards, Banners, menus and Dialogs use `borderRadius-large` (16px). Featured and hero cards use `borderRadius-xlarge` (24px). Checkboxes, inline code and small square avatars use `borderRadius-small` (6px). Labels, Chips, Counters, StateLabels and people's avatars are `borderRadius-full`. Nothing is square.

**Borders and shadows: hairline plus lift.** Every raised surface has a `borderWidth-thin` hairline in `borderColor-default` *and* a soft mauve-tinted shadow: `shadow-resting-small` on cards and boxes, `shadow-resting-xsmall` on buttons, `shadow-floating-small` on menus, `shadow-floating-large` on Dialogs. Dialog headers carry a `borderColor-default` rule; their footers do not. Dividers inside a box use `borderColor-muted`. Input boundaries use `control-borderColor-rest` (3:1) plus `shadow-inset`. Dashed borders mean a drop zone, nothing else. Never add a coloured left-border accent to a card.

**Focus.** The focus ring is for keyboard users. It shows only when focus comes from the keyboard (Tab, Shift+Tab, arrow keys), the rule of CSS `:focus-visible`; a click, tap or drag never shows it, so pointer use stays clean. Text fields are the one exception: they keep the ring while they hold the caret. The ring is a 2px solid `focus-outlineColor` outline at 2px offset and reads at least 3:1 on every surface in both themes. Never remove it for keyboard focus and never replace it with a glow alone. Toolkits without `:focus-visible` copy the rule: Qt Widgets tracks the last input (pmFocusVisible), Qt Quick uses visualFocus or PmFocusTracker, Slint uses PmFocusScope (Tab only) and Avalonia its own `:focus-visible`.

**States.** Hover changes the fill one step (`button-default-bgColor-hover`, `control-transparent-bgColor-hover`), never the hue. Cards lift from `shadow-resting-small` to `shadow-resting-medium` on hover. Press uses the `*-active` fill; there is no scale or bounce on dense controls, except inside a playful motion scope, where Button, Checkbox, Radio and Toggle get a small press and spring (see Animations). Disabled controls use `bgColor-disabled` and `fgColor-disabled`, and keep their size.

**Motion.** Two kinds, documented in full under Animations. **Sleepy** is the default everywhere: slow, drifting, no overshoot (`duration-sleepy-*`, `easing-sleepy-*`). **Playful** is opted into for moments, success, empty states, onboarding and celebrations, by setting `data-motion="playful"` on a region (`duration-playful-*`, `easing-playful-*`). Chrome stays shared: `duration-fast` (120ms) for hover and press, `duration-base` (200ms) for overlays, `duration-slow` (360ms) for Dialogs, on `easing-standard`. Use the catalog classes (`pm-m-rise`, `pm-m-pounce`, `pm-m-ear-twitch`…) rather than writing keyframes. Under `prefers-reduced-motion`, playful falls back to sleepy and sleepy keeps only fades. Motion covers how things arrive and leave; on touch screens the components also react to the finger (presses compress, drags follow, releases settle on the current motion kind), as Mobile and widgets describes under Reactivity.

**Sound.** Rare and soft, documented in full under Sound (`project/sound.md`). The components play their own cues; the theme pair picks the voices. Blanc and Noir are mostly silent, with a soft tick where a finger hides the threshold and a soft note when something finishes or needs attention. Latte and Mocha are warmer. Button presses, opening and closing never sound in any theme, and typing sounds are off until someone turns them on. Give every app a sound setting (`Purrimer.useSound()`), separate from motion; `data-sound="off"` mutes a region.

**Gradients.** None. Purrimer is flat: solid surfaces, hairlines and soft shadows. The one exception is ColorDialog, whose colour square and sliders show colour as data.

**Layout.** App shells max out at 1280px with a 296px sidebar; reading columns at 768px. Page headers use `base-size-48` vertical rhythm. Dense lists are bordered rows inside one box, not stacks of separate cards. Under 768px the mobile rules take over: one column, 16px gutters (`mobile-gutter`), 44px touch targets (`touch-target-min`) and the primary action at the bottom; see Mobile and widgets.

## Iconography

Use **Octicons**, Primer's own set: 16px for inline and control icons, 24px for standalone and empty states. Icons fill with `currentColor`, so they take the text colour of their context: `fgColor-muted` in neutral rows, `fgColor-accent` when selected, the role colour inside a status. Never thicken or recolour an icon for emphasis; change its context instead. The bundle's `Icon` component ships the common set as inline SVG; for anything else, load the matching path from `@primer/octicons@19.15.0`. Emoji and Unicode glyphs are never used as icons; `·` may separate metadata.

## Components

Purrimer follows Primer's inventory. Each component has a guideline and a live preview under Components.

- **Actions:** Button (default, primary, invisible, danger; small, medium, large), ActionList, ActionMenu.
- **Navigation:** UnderlineNav for page-level navigation, SegmentedControl for switching a view's value, Tabs for switching panels (document tabs whose current tab joins its panel).
- **Forms:** TextField (label, input, caption, validation), Textarea, Select, Checkbox, Radio, Toggle.
- **Status and metadata:** Label (outlined, Primer), Chip (filled, Sleepy Cat), CounterLabel, StateLabel, Banner, Timeline.
- **People:** Avatar and AvatarStack.
- **Containers:** Card, Dialog.
- **Mobile:** MobileScreen, AppBar, BottomNav, BottomSheet, Snackbar, ListSection, ListItem, FAB, HoldMenu, SearchBar and ChipGroup, plus MobileFrame for mockups. They set touch density on themselves and react to touch, drags and scrolling; see Mobile and widgets, Reactivity and Gestures.
- **Widgets:** home-screen widgets in the iOS and Android sizes: Widget, StatWidget, ListWidget, ProgressWidget and ActionsWidget.
- **Qt Widgets:** the desktop widget set, ported from Qt; see Qt Widgets below. Desktop only.
- **Motion:** Motion, MotionScope, Presence, Stagger, Swap, Collapse; loading with Spinner, LoadingDots, Skeleton and ProgressBar; text with CountUp, Typewriter and TextReveal; celebration with Burst. Hooks and `Purrimer.motion` are listed under Animations.
- **Sound:** built into the components. `Purrimer.sound`, `useSound` and the `cue` props are listed under Sound.

**Intentional additions to Primer.** Chip (a filled pastel tag from Sleepy Cat, for soft categorisation where an outlined Label is too formal), Card (Sleepy Cat's card on Primer's Box structure) and Tabs (document tabs with squircle corners, matching TabBar and MainWindow). Primer's own `info` role does not exist; Purrimer adds sapphire `info` so mauve can stay the brand rather than double as "information". The motion components are Purrimer's own: Spinner, Skeleton and ProgressBar follow Primer's sizes and roles, and everything in the Motion group exists to carry the two motion kinds.

## Qt Widgets

Purrimer carries Qt's whole QWidget set, so a desktop tool (a Qt app's web twin, a Love2D or engine UI, an editor) can be built with the same names and behaviour. The set is for desktops and large tablets with a pointer; on phones use the Mobile components instead. Every Qt class maps to one Purrimer component, named without the Q. Props follow Qt's property names in camelCase, with React's `value`/`defaultValue`/`onChange` pattern in place of signals; each component's guideline lists its mapping.

Qt classes that already had a Purrimer equivalent stay with it:

| Qt class | Purrimer |
| --- | --- |
| QPushButton | Button (`default` is `primary`, `flat` is `invisible`, a menu is ActionMenu, checkable is Toggle or SegmentedControl) |
| QCheckBox | Checkbox (`tristate` is `indeterminate`) |
| QRadioButton | Radio |
| QLineEdit | TextField (`echoMode Password` is `type="password"`) |
| QTextEdit, QPlainTextEdit, QTextBrowser | Textarea; read-only rich text is prose with `pm-link` (a QPlainTextEdit used for code is CodeEditor) |
| QComboBox (not editable) | Select |
| QTabWidget | Tabs; TabBar when tabs close, move or get added |
| QProgressBar | ProgressBar |
| QDialog | Dialog |
| QLabel | text in the type styles (`text-body-medium`, `text-title-small`…) |
| QWidget, layouts | a `div` with the spacing tokens |

New components, grouped as Qt Designer's widget box groups them:

| Qt class | Purrimer |
| --- | --- |
| QPlainTextEdit as a code editor (Qt's Code Editor example) | CodeEditor |
| QSpinBox, QDoubleSpinBox | SpinBox |
| QDateEdit, QTimeEdit, QDateTimeEdit | DateTimeEdit |
| QSlider, QDial, QScrollBar | Slider, Dial, ScrollBar |
| QKeySequenceEdit | KeySequenceEdit |
| QComboBox (editable), QCompleter | ComboBox |
| QFontComboBox | FontComboBox |
| QCalendarWidget | CalendarWidget |
| QLCDNumber | LCDNumber |
| QToolButton, QCommandLinkButton, QDialogButtonBox | ToolButton, CommandLinkButton, DialogButtonBox |
| QMenu, QMenuBar, QToolBar, QStatusBar, QSizeGrip | Menu, MenuBar, ToolBar, StatusBar, SizeGrip |
| QMainWindow, QDockWidget, QMdiArea, QMdiSubWindow | MainWindow, DockWidget, MdiArea |
| QFrame, QGroupBox, QToolBox, QStackedWidget, QScrollArea, QSplitter | Frame, GroupBox, ToolBox, StackedWidget, ScrollArea, Splitter |
| QTabBar | TabBar |
| QListView, QListWidget, QTreeView, QTreeWidget, QTableView, QTableWidget, QColumnView, QUndoView | ListView, TreeView, TableView, ColumnView, UndoView |
| QToolTip, QWhatsThis, QRubberBand, QSplashScreen | ToolTip (`whatsThis` for QWhatsThis), RubberBand, SplashScreen |
| QMessageBox, QInputDialog, QProgressDialog, QErrorMessage | MessageBox, InputDialog, ProgressDialog, ErrorMessage |
| QColorDialog, QFontDialog, QFileDialog, QWizard | ColorDialog, FontDialog, FileDialog, Wizard |

**Rules for the Qt set.** The Qt components use the same tokens and rules as everything else: sentence case ("Restore defaults", not "Restore Defaults"), `borderRadius-medium` controls and `borderRadius-large` surfaces, hairline plus lift, the focus ring, Octicons. Button order is Purrimer's, not a platform's: the accepting button is last on the right, and DialogButtonBox enforces it. Selection in every item view is `bgColor-accent-muted`; menus, popups and floating docks are overlay surfaces with `shadow-floating-small`. Keyboard behaviour follows Qt (arrow keys in views and menus, Page keys in steppers, Alt mnemonics in MenuBar, extended selection with Shift and Ctrl).

**Out of scope.** QGraphicsView, QOpenGLWidget, QQuickWidget and QSvgWidget are drawing surfaces, not widgets with a look of their own: render into a `canvas` or `svg` inside a Frame. QSystemTrayIcon and QFocusFrame have no web equivalent; the focus ring covers QFocusFrame's job.


---

## Consuming this system (generated — do not edit)

Every path named below is under `project/` in this design system: read `project/api/tokens.md`, not `api/tokens.md`.

`components/bundle.js` defines `window.Purrimer` (109 components); `components/bundle.css` is its stylesheet; `tokens.css` is every token as a CSS variable plus `@font-face` for the fonts. `components/bundle.css` reads its variables from `tokens.css`. The bundle needs react 18 (not packed in this system: bring your own copy) (`window.React`), react-dom 18 (not packed in this system: bring your own copy) (`window.ReactDOM`), loaded before it. Build any UI by mounting these components; never hand-build a control or draw an icon the system provides.

- **Standalone page:** inline `tokens.css` and `components/bundle.css` in a `<style>`, then the library files and `components/bundle.js` as classic scripts (a file containing `</style`, `</script` or `<!--` breaks an inline element: write the sequence `<\/style`, `<\/script` or `\x3C!--` in your copy, or load that file by URL).
- **Design canvas:** bring `tokens.css`, `components/bundle.css`, `components/bundle.js` and `components/index.d.ts` (for the editor’s props panel) onto the canvas in full, as the canvas type’s design-system components reference says (a server-side copy first where it offers one); in each artboard that uses this system, right after the `support.js` line, load `tokens.css` first, then the stylesheet, then the script; skip the library files (the artboard supplies React); mount with `<x-import component-from-global-scope="Purrimer.<Comp>" …>`.
- **Slides deck, or any surface that cannot run the bundle:** tokens and fonts — the values are on `api/tokens.md`; the deck takes `tokens.json` by file path for its colour pickers, and fonts as “Fonts” below says.

Fonts: `tokens.css` loads each font from its file, by path.

- **Design canvas:** copy `fonts/MonaSans-VF.woff2`, `fonts/MonaSansMono-VF.woff2`, `fonts/Quicksand-VF.woff2`, `fonts/PlaywriteGBS-VF.woff2` and `fonts/JetBrainsMono-VF.woff2` to the same paths under the canvas’s `project/ds/<folder>/` (`<folder>` is the folder you install this system under; `fonts/MonaSans-VF.woff2` lands on `project/ds/<folder>/fonts/MonaSans-VF.woff2`), in the same call that installs this system; the copy of `tokens.css` that each artboard links loads them from there. If the install’s reply leaves a font out, bring that font in as for any other page.
- **Slides deck:** for each family you use in the deck (`faces` holds at most the number of typefaces Slides’ `deck-files.md` gives), install its file with the system and name the path it lands on as that family’s `src` in `project/deck.json` `faces`, under the key in the Slides column. A deck takes a font as a file only under the rule in Slides’ `fonts.md` (no space or leading underscore in its path, for two): any other font, or one kept by id, is uploaded as `fonts.md` says.
- **Any other page:** one file per family is enough (below: the upright face nearest regular weight; bold and italic synthesize). Fetch it as the fetch column says (Artifact tool `read`, that id or path as `path`), upload it as an asset (`publish`, `file_path`, `asset:true`) and declare it with an `@font-face { font-family: "<family>"; src: url(<uploaded>) }` rule.

| family | file | fetch | CSS | Slides `faces` key |
| --- | --- | --- | --- | --- |
| Mona Sans | `fonts/MonaSans-VF.woff2` (weight 200 900) | `read` the file with `project/` in front | `var(--font-sans)` | `mona-sans` |
| Mona Sans Mono | `fonts/MonaSansMono-VF.woff2` (weight 200 900) | `read` the file with `project/` in front | `var(--font-mono)` | `mona-sans-mono` |
| Quicksand | `fonts/Quicksand-VF.woff2` (weight 300 700) | `read` the file with `project/` in front | `var(--font-heading)` | `quicksand` |
| Playwrite GB S | `fonts/PlaywriteGBS-VF.woff2` (weight 100 400) | `read` the file with `project/` in front | `var(--font-accent)` | `playwrite-gb-s` |
| JetBrains Mono | `fonts/JetBrainsMono-VF.woff2` (weight 100 800) | `read` the file with `project/` in front | `var(--font-numeric)` | `jetbrains-mono` |

**Read, per thing:** a component’s props, parts and examples: `api/components/<Comp>.md`; icon names: `api/icons.md`; token values: `api/tokens.md`. After this README, fetch the cards and fonts you need in ONE message as parallel calls — none depends on another.

**Two rules.** Before you use a thing — a component, a token group, an icon, an asset — read its card from the index below; a value you did not read from a card is a guess. `tokens.json`, `manifest.json`, `components/index.d.ts` and `design-system.json` are sources for tools: hand them over. `components/<Comp>/README.md` is the long-form second read a card links to; `SKILL.md` and `artifact-type/` beside them are authoring guidance, not needed to consume the system.

## Index (generated — do not edit)

**Tokens**

- `api/tokens.md` — Every token: surface, text, border, palette, type, spacing, radius, shadow, size, border-width, duration, easing. (36.5k)

**Icons and assets**

- `api/icons.md` — 329 icon names for `Icon` and every `icon=` prop. (4.9k)

**Guidelines** (the rest of this brand book, a file each)

- `animations.md` · `mobile.md` · `platforms.md`

**Components** (`api/components/<Comp>.md`, 114; 5 of them showcase pages)

- **Actions**: `Button` — Primer's button in four variants (default, primary, invisible, danger) and three sizes, softened to borderRadius-medium · `IconButton` — A square Button that holds one Octicon and no visible label · `ActionList` — A vertical list of interactive rows: navigation, selection and menu items, the backbone of Primer's NavList, ActionMenu and SelectPanel · `ActionMenu` — A Button that opens an overlay holding an ActionList: Primer's menu · `ToolButton` — A compact button for toolbars, with an optional menu: Qt's QToolButton · `CommandLinkButton` — A large button with a title and a description, for choosing a path: Qt's QCommandLinkButton (the Windows wizard style) · `DialogButtonBox` — Lays out a dialog's buttons by role: Qt's QDialogButtonBox
- **Foundations**: `Icon` — Inline Octicons at 16px, Primer's own icon set, filled with currentColor
- **Navigation**: `UnderlineNav` — Page-level navigation between sibling views (a repository's Code, Issues, Pull requests), with a mauve underline on the current item · `SegmentedControl` — Switches one value of the current view (preview vs code, list vs board), Primer's segmented control on a 10px track · `Tabs` — Document tabs that switch panels: a muted strip whose current tab joins its panel, the same look as TabBar inside MainWindow · `MenuBar` — The row of menus at the top of an app window: Qt's QMenuBar · `ToolBar` — A strip of ToolButtons and small widgets: Qt's QToolBar · `TabBar` — Document tabs that can close, move and be added: Qt's QTabBar, and QTabWidget in document mode when tabs carry content
- **Forms**: `TextField` — A labelled text input with an optional caption and validation message: Primer's FormControl and TextInput as one component · `Textarea` — A multi-line input with the same label, caption and validation rules as TextField · `Select` — A custom single-choice listbox styled to match TextField, whose open state is the same one-piece shape as an open ActionMenu · `Checkbox` — A 16px checkbox with a label and optional caption · `Radio` — A 16px radio button for choosing exactly one option from a short list · `Toggle` — An on/off switch that applies immediately: Primer's ToggleSwitch, a rounded-rectangle track with a sliding handle · `CodeEditor` — A code editor and viewer with syntax highlighting, line numbers and a current-line band: Qt's QPlainTextEdit set up as in Qt's Code Editor example · `SpinBox` — A number field with stepper buttons: Qt's QSpinBox, and QDoubleSpinBox when decimals is set · `DateTimeEdit` — A sectioned date and time field: Qt's QDateTimeEdit, with mode="date" for QDateEdit and mode="time" for QTimeEdit · `Slider` — Picks a value from a continuous range by dragging: Qt's QSlider · `Dial` — A rotary control: Qt's QDial · `ScrollBar` — A standalone scroll bar for content you scroll yourself: Qt's QScrollBar · `KeySequenceEdit` — Records a keyboard shortcut: Qt's QKeySequenceEdit · `ComboBox` — An editable combo box with completion: Qt's QComboBox with setEditable(true) and its QCompleter · `FontComboBox` — A Select of font families, each drawn in its own face: Qt's QFontComboBox · `CalendarWidget` — A month grid for picking a day: Qt's QCalendarWidget
- **Status**: `Label` — Primer's outlined label: a small pill with a hairline border for metadata and issue labels · `Chip` — A filled pastel tag from Sleepy Cat, for categories and soft status that people scan for · `CounterLabel` — A small rounded count beside a label, tab or button · `StateLabel` — A solid pill that states where an issue or pull request stands, always with an Octicon and a word · `Banner` — A full-width message about the page or a section: info, warning, critical, success or upsell · `Timeline` — A vertical history of events on an item: commits, reviews, state changes · `LCDNumber` — A seven-segment readout: Qt's QLCDNumber
- **People**: `Avatar` — A person's or organisation's picture, with an initials fallback in a soft role tint · `AvatarStack` — A compact group of overlapping Avatars for the people on an item, Primer's stack: the first avatar on top, the rest tucked behind it
- **Containers**: `Card` — Primer's Box with Sleepy Cat's softness: a bordered, lifted container with an optional header and divided rows · `Frame` — A plain container with a border or fill, or a dividing line: Qt's QFrame · `GroupBox` — A titled group of controls: Qt's QGroupBox · `ToolBox` — A column of tabs where exactly one page is open: Qt's QToolBox · `StackedWidget` — Shows one of several pages at a time: Qt's QStackedWidget · `ScrollArea` — A scrolling, framed region: Qt's QScrollArea · `Splitter` — Resizable panes with draggable handles: Qt's QSplitter
- **Overlays**: `Dialog` — A modal surface for focused tasks and confirmations, built on Primer's overlay dialog: header, body and footer · `Menu` — A popup menu with shortcuts, checkable items and submenus: Qt's QMenu · `ToolTip` — A short label that appears on hover and focus: Qt's QToolTip · `MessageBox` — A small modal that asks a question or reports a problem: Qt's QMessageBox
- **Motion**: `Motion` — Plays one catalog animation on its element, in the motion kind of its scope: sleepy by default, playful inside a playful MotionScope · `MotionScope` — Sets the motion kind for everything inside it: sleepy, the default, or playful for a moment that deserves it · `Presence` — Keeps a child mounted until its exit animation has finished, so things can leave as gently as they arrived · `Stagger` — Plays the same entrance on each child, one after another, by the kind's stagger token (90ms sleepy, 45ms playful) · `Swap` — Crossfades from one child to the next when swapKey changes: Copy becomes Copied, Follow becomes Following, a count becomes the next count · `Collapse` — Opens and closes content to and from its natural height, on the kind's move curve · `Spinner` — A rotating arc that says "working on it" for waits under about ten seconds: Primer's spinner, chasing its tail · `LoadingDots` — Three small dots for short, inline waits; or three drifting bubbles while waiting on a person · `Skeleton` — Placeholder shapes that hold the layout while content loads, with a slow sunbeam or a sleepy breath · `ProgressBar` — Shows how far along a task is, or that it is moving when the end is unknown · `CountUp` — Animates a number to its value: ticking up, or rolling each digit like an odometer · `Typewriter` — Types text one character at a time, with a mauve caret · `TextReveal` — Reveals a line word by word or letter by letter with any entrance, or untangles it from scrambled letters · `Burst` — Celebration particles from the centre of whatever it wraps: confetti when playful, drifting motes when sleepy · `MotionAttention` (showcase page) — MotionAttention · `MotionChoreography` (showcase page) — MotionChoreography · `MotionEntrances` (showcase page) — MotionEntrances · `MotionLoops` (showcase page) — MotionLoops · `MotionScenes` (showcase page) — MotionScenes
- **Windows**: `StatusBar` — The line along the bottom of a window: Qt's QStatusBar · `SizeGrip` — The dotted corner that resizes a window or panel: Qt's QSizeGrip · `DockWidget` — A titled panel that docks to a window's edge or floats: Qt's QDockWidget · `MainWindow` — An application shell: Qt's QMainWindow, with its menu bar, toolbars, dock areas, central widget and status bar · `MdiArea` — A desktop of movable sub-windows, or tabs: Qt's QMdiArea with QMdiSubWindow · `RubberBand` — The selection rectangle you drag across items: Qt's QRubberBand, with the drag-select area that draws it · `SplashScreen` — The card shown while an app starts: Qt's QSplashScreen
- **Item views**: `ListView` — A selectable list or icon grid: Qt's QListView and QListWidget · `TreeView` — A hierarchical list, optionally with columns: Qt's QTreeView and QTreeWidget · `TableView` — A sortable, selectable, optionally editable grid: Qt's QTableView and QTableWidget · `ColumnView` — Browses a hierarchy as side-by-side columns: Qt's QColumnView (Finder's column view) · `UndoView` — The history of an undo stack, clickable to jump back or forward: Qt's QUndoView
- **Dialogs**: `InputDialog` — Asks for a single value: Qt's QInputDialog · `ProgressDialog` — Shows progress of a long task, with a way to cancel: Qt's QProgressDialog · `ErrorMessage` — Shows queued error or debug messages, each of which people can silence: Qt's QErrorMessage · `ColorDialog` — Picks a colour: Qt's QColorDialog · `FontDialog` — Picks a font family, style, size and effects: Qt's QFontDialog · `FileDialog` — Opens or saves files in a tree you provide: Qt's QFileDialog · `Wizard` — Walks people through a task in steps: Qt's QWizard in modern style, with a step list
- **Mobile**: `MobileFrame` — A phone-sized viewport (390 by 844 with a status bar and home indicator) for mockups and previews of mobile screens · `MobileScreen` — The layout of one mobile screen: AppBar on top, a scrolling body, an optional FAB, BottomNav at the bottom and a slot for overlays · `AppBar` — The top bar of a mobile screen: a back or menu button, the screen title and up to two icon actions · `BottomNav` — The bottom navigation bar: three to five top-level destinations, shown as Octicons, with the current one marked by a short mauve bar · `BottomSheet` — A sheet that slides up from the bottom of the screen: the mobile home for menus, choices, short forms and confirmations · `Snackbar` — A short message at the bottom of the screen that confirms what just happened, with one optional action · `ListSection` — A group of ListItems with an optional header and footer: the building block of every mobile list screen · `ListItem` — One row of a mobile list: an optional leading icon tile or avatar, a headline, supporting text and a trailing value, control or chevron · `FAB` — The floating action button: one squircle button for the main thing people create on a screen · `HoldMenu` — Press and hold a button to open more options around it, slide onto one and release to choose it; a plain tap still does the button's own job · `SearchBar` — A full-width search field for the top of a mobile screen, with a clear button and a Cancel action · `ChipGroup` — A row of filter chips that narrow what a screen shows; one or several can be on · `MobileNavigator` — A stack of screens for a phone app: pushed screens slide in from the edge, tabs crossfade, a swipe from the left edge goes back, and marked elements travel bet… · `WheelPicker` — Scroll-snap wheels for picking from an ordered set on a phone: one column for a list, several for the parts of a time or date · `KeyboardFooter` — A footer for a screen's primary action that sits at the bottom of a MobileScreen and rides above the on-screen keyboard · `AlertSheet` — A short decision in a bottom sheet: a title with an optional status icon, a message, and full-width buttons with the accepting one last · `ActionSheet` — A menu in a bottom sheet: 48px rows with icon tiles and descriptions, submenus one level in, and a Cancel button within thumb reach · `InfoButton` — An info button that opens a short explanation in a bottom sheet: what a phone uses where the desktop would use a tooltip · `ReorderList` — A list people put in their own order by holding a row, or pressing its handle, and dragging it to a new place · `Carousel` — Slides side by side on scroll snap, with a page marker that follows the scroll one to one · `ImageViewer` — A photo on a dark stage that people pinch or double-tap to zoom, drag to look around, and drag down to close
- **Widgets**: `Widget` — The home-screen widget surface that every Purrimer widget sits on, in the three platform sizes · `StatWidget` — A widget for one figure: a label, the number, an optional change and an optional sparkline · `ListWidget` — A widget for a short list: the next few tasks, events or messages · `ProgressWidget` — A widget for how far along something is: a ring or a bar with a label · `ActionsWidget` — A widget of shortcuts: up to four squircle tiles (eight in large) that each open one action in the app
