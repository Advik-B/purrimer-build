# purrimer-build

Generates the Purrimer design system's styles and components for seven targets from one `tokens.json`, with Jinja2
templates.

| Target | Output | What you get |
| --- | --- | --- |
| `css` | `css/` | Two flavours: `purrimer.css` (custom properties, fonts, `.text-*` styles) with `purrimer-components.css` (`pm-*` classes), or `purrimer-classless.css`, which styles plain HTML |
| `svelte` | `svelte/` | Svelte 5 components (runes, snippets), theme store, tokens and icons as TypeScript |
| `solid` | `solid/` | Solid 2 components (`@solidjs/web`), theme helpers, tokens and icons as TypeScript |
| `qtwidgets` | `qtwidgets/purrimer_qt/` | A PySide6 package: one QSS file per theme, `theme`, `icons`, `tokens` and widget classes |
| `qtquick` | `qtquick/Purrimer/` | A QML module: `Purrimer` and `Octicons` singletons and one `.qml` file per component |
| `avalonia` | `avalonia/` | `Advik.Purrimer.Avalonia.csproj` around `Purrimer/`: Avalonia 12 resources, theme variants, icon geometries, control themes and control classes |
| `slint` | `slint/` | Slint globals (`Purrimer`, `PurrimerMotion`, `PurrimerIcons`) and one `.slint` file per component |

Every target covers every component in the [gallery](#components) below (`purrimer components` lists them per
target). The themes are Blanc (default), Noir, Latte and Mocha.

## Install

Every release publishes one package per target. Pick the one for your toolkit:

| Toolkit | Package | Install |
| --- | --- | --- |
| Avalonia 12 (C#) | [Advik.Purrimer.Avalonia](https://www.nuget.org/packages/Advik.Purrimer.Avalonia) on NuGet | `dotnet add package Advik.Purrimer.Avalonia` |
| Slint (Rust) | [advik](https://crates.io/crates/advik) on crates.io, feature `purrimer-slint` | `cargo add advik --build --features purrimer-slint` |
| Qt Widgets (PySide6) | [advik-ui](https://pypi.org/project/advik-ui/) on PyPI, extra `purrimer-qt` | `pip install "advik-ui[purrimer-qt]"` |
| Qt Quick (PySide6) | [advik-ui](https://pypi.org/project/advik-ui/) on PyPI, extra `purrimer-quick` | `pip install "advik-ui[purrimer-quick]"` |
| Qt Quick (C++) | `advik-purrimer-qtquick-<version>.zip` on [GitHub Releases](https://github.com/Advik-B/purrimer-build/releases/latest) | Download and unzip |
| Svelte 5 | [@advikwastaken/purrimer-svelte](https://www.npmjs.com/package/@advikwastaken/purrimer-svelte) on npm | `npm install @advikwastaken/purrimer-svelte` |
| Solid 2 | [@advikwastaken/purrimer-solid](https://www.npmjs.com/package/@advikwastaken/purrimer-solid) on npm | `npm install @advikwastaken/purrimer-solid` |
| Plain CSS | [@advikwastaken/purrimer-css](https://www.npmjs.com/package/@advikwastaken/purrimer-css) on npm | `npm install @advikwastaken/purrimer-css` |

Slint for C++, JavaScript or Python has no registry package: use `advik-purrimer-slint-<version>.zip` from the same
release. Every package is also attached to the release as a file.

Each package carries its docs in a `docs/` folder: the component pages with that toolkit's examples, and the
[design guidelines](#design-system). The whole design system, with its previews and React bundle, is
`advik-purrimer-design-system-<version>.zip` on the same release.

## Usage

Each example below shows a Chip and a primary Button that switches the theme. The props of every component, with an
example per toolkit, are on its page in [docs/components](docs/components/README.md).

### C# (Avalonia)

Add `Avalonia.Themes.Fluent` too, then merge the three Purrimer dictionaries in `App.axaml`:

```xml
<Application xmlns="https://github.com/avaloniaui"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             x:Class="Demo.App">
  <Application.Styles>
    <FluentTheme />
  </Application.Styles>
  <Application.Resources>
    <ResourceDictionary>
      <ResourceDictionary.MergedDictionaries>
        <ResourceInclude Source="avares://Advik.Purrimer.Avalonia/Purrimer/Purrimer.axaml" />
        <ResourceInclude Source="avares://Advik.Purrimer.Avalonia/Purrimer/Icons.axaml" />
        <ResourceInclude Source="avares://Advik.Purrimer.Avalonia/Purrimer/Controls.axaml" />
      </ResourceDictionary.MergedDictionaries>
    </ResourceDictionary>
  </Application.Resources>
</Application>
```

Built-in controls such as `Button` pick up the Purrimer look; the rest are `pm:` controls:

```xml
<Window xmlns="https://github.com/avaloniaui"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:pm="using:Advik.Purrimer.Avalonia"
        x:Class="Demo.MainWindow">
  <StackPanel Margin="24" Spacing="12">
    <pm:Chip Text="Shipped" Tone="Success" />
    <Button Classes="primary" Content="Switch to Noir" pm:ButtonAssist.LeadingIcon="check" Click="OnSwitch" />
  </StackPanel>
</Window>
```

```csharp
using Advik.Purrimer.Avalonia;

private void OnSwitch(object? sender, RoutedEventArgs e) =>
    Application.Current!.RequestedThemeVariant = PurrimerThemes.Noir; // Blanc, Noir, Latte or Mocha
```

### Rust (Slint)

The crate ships the `.slint` files; `slint-build` compiles them with your UI. In `Cargo.toml`:

```toml
[dependencies]
slint = "1.18"

[build-dependencies]
slint-build = "1.18"
advik = { version = "0.1", features = ["purrimer-slint"] }
```

`build.rs` registers the files as the `@purrimer` library:

```rust
fn main() {
    let config = slint_build::CompilerConfiguration::new()
        .with_library_paths(std::collections::HashMap::from([advik::purrimer_slint::library()]));
    slint_build::compile_with_config("ui/app.slint", config).unwrap();
}
```

`ui/app.slint`:

```slint
import { Button, ButtonVariant, Chip, ChipTone, Purrimer, PurrimerTheme } from "@purrimer/purrimer-components.slint";

export { Purrimer, PurrimerTheme } // so Rust can set the theme

export component App inherits Window {
    default-font-family: Purrimer.text-body-medium.font-family;
    background: Purrimer.bg-color-default;
    VerticalLayout {
        padding: 24px;
        spacing: 12px;
        Chip { text: "Shipped"; tone: ChipTone.success; }
        Button {
            text: "Switch to Noir";
            variant: ButtonVariant.primary;
            clicked => { Purrimer.theme = PurrimerTheme.noir; }
        }
    }
}
```

`src/main.rs`:

```rust
slint::include_modules!();

fn main() -> Result<(), slint::PlatformError> {
    let app = App::new()?;
    app.global::<Purrimer>().set_theme(PurrimerTheme::Mocha); // Blanc, Noir, Latte or Mocha
    app.run()
}
```

### Python (Qt Widgets)

The package imports as `purrimer_qt`. `apply()` loads the fonts and the stylesheet for a theme:

```python
import sys

from PySide6.QtWidgets import QApplication, QMainWindow, QVBoxLayout, QWidget

from purrimer_qt import apply
from purrimer_qt.components import Button, Chip, TextField
from purrimer_qt.enums import ButtonVariant, ChipTone

app = QApplication(sys.argv)
apply(app, "noir")  # blanc, noir, light (Latte) or dark (Mocha)

window = QMainWindow()  # the stylesheet paints QMainWindow and QDialog backgrounds
body = QWidget()
layout = QVBoxLayout(body)
layout.addWidget(TextField("Name", placeholder="Ada Lovelace"))
layout.addWidget(Chip("Shipped", ChipTone.SUCCESS))
save = Button("Save", ButtonVariant.PRIMARY, leading_icon="check")
save.clicked.connect(lambda: apply(app, "blanc"))
layout.addWidget(save)
window.setCentralWidget(body)
window.show()

sys.exit(app.exec())
```

### QML (Qt Quick)

From Python, install `advik-ui[purrimer-quick]` and call `purrimer_quick.register(engine)`, which adds the bundled
module to the import path. Otherwise unzip the release file; `qtquick/Purrimer/` is the module. It needs Qt 6.9 or
later.

```qml
import QtQuick
import Purrimer

Window {
    width: 320; height: 160
    visible: true
    color: Purrimer.bgColorDefault
    Component.onCompleted: Purrimer.theme = "noir"  // blanc, noir, light (Latte) or dark (Mocha)

    Column {
        anchors.centerIn: parent
        spacing: 12
        Chip { text: "Shipped"; tone: "success" }
        Button {
            text: "Back to Blanc"; variant: "primary"; leadingIcon: "check"
            onClicked: Purrimer.theme = "blanc"
        }
    }
}
```

Add the module to the import path. From Python, with the package:

```python
import purrimer_quick

engine = QQmlApplicationEngine()
purrimer_quick.register(engine)  # or engine.addImportPath("path/to/qtquick") for the unzipped folder
engine.load("main.qml")
```

From C++ call `engine.addImportPath(...)` the same way, or set `QML_IMPORT_PATH`.

### Svelte

Import the two stylesheets once, at the app root:

```svelte
<script lang="ts">
  import "@advikwastaken/purrimer-svelte/purrimer.css";
  import "@advikwastaken/purrimer-svelte/purrimer-components.css";
  import { Button, Chip, applyTheme, theme } from "@advikwastaken/purrimer-svelte";
</script>

<Chip text="Shipped" tone="success" />
<Button
  variant="primary"
  leadingIcon="check"
  label={theme.current === "noir" ? "Back to Blanc" : "Switch to Noir"}
  onclick={() => applyTheme(theme.current === "noir" ? "blanc" : "noir")}
/>
```

`applyTheme()` sets `data-theme` on `<html>` and remembers the choice; call `restoreTheme()` once on start-up to
bring it back.

### Solid

The package ships JSX, so build with `@solidjs/vite-plugin` (or another Solid-aware bundler):

```tsx
import "@advikwastaken/purrimer-solid/purrimer.css";
import "@advikwastaken/purrimer-solid/purrimer-components.css";
import { Button, Chip, applyTheme, currentTheme } from "@advikwastaken/purrimer-solid";

export default function App() {
  const toggle = () => applyTheme(currentTheme() === "noir" ? "blanc" : "noir");
  return (
    <>
      <Chip text="Shipped" tone="success" />
      <Button variant="primary" leadingIcon="check" label="Toggle theme" onClick={toggle} />
    </>
  );
}
```

### Plain CSS

With a bundler such as Vite:

```css
@import "@advikwastaken/purrimer-css/purrimer.css";            /* tokens, themes and fonts */
@import "@advikwastaken/purrimer-css/purrimer-components.css"; /* pm-* classes */
```

```html
<!-- Set data-theme="noir", "light" (Latte) or "dark" (Mocha) on <html>; without it you get Blanc. -->
<span class="pm-chip pm-chip--success">Shipped</span>
<button class="pm-button pm-button--primary">Save</button>
```

Or import `purrimer-classless.css` on its own to style plain HTML with no classes; see
[Using the build output](#using-the-build-output) for which elements it covers.

## Components

Each component has a page in [docs/components](docs/components/README.md) with its props and a working example for
every target, screenshotted in Blanc and Noir. The gallery shows the CSS target in Blanc.

<!-- gallery:start -->

<table>
<tr>
<td align="center" valign="top"><a href="docs/components/Icon.md"><img src="docs/screenshots/css/Icon-blanc.png" width="240" alt="Icon"><br><b>Icon</b></a></td>
<td align="center" valign="top"><a href="docs/components/Button.md"><img src="docs/screenshots/css/Button-blanc.png" width="240" alt="Button"><br><b>Button</b></a></td>
<td align="center" valign="top"><a href="docs/components/IconButton.md"><img src="docs/screenshots/css/IconButton-blanc.png" width="240" alt="IconButton"><br><b>IconButton</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/ActionList.md"><img src="docs/screenshots/css/ActionList-blanc.png" width="240" alt="ActionList"><br><b>ActionList</b></a></td>
<td align="center" valign="top"><a href="docs/components/ActionMenu.md"><img src="docs/screenshots/css/ActionMenu-blanc.png" width="240" alt="ActionMenu"><br><b>ActionMenu</b></a></td>
<td align="center" valign="top"><a href="docs/components/CommandLinkButton.md"><img src="docs/screenshots/css/CommandLinkButton-blanc.png" width="240" alt="CommandLinkButton"><br><b>CommandLinkButton</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/ToolButton.md"><img src="docs/screenshots/css/ToolButton-blanc.png" width="240" alt="ToolButton"><br><b>ToolButton</b></a></td>
<td align="center" valign="top"><a href="docs/components/ToolBar.md"><img src="docs/screenshots/css/ToolBar-blanc.png" width="240" alt="ToolBar"><br><b>ToolBar</b></a></td>
<td align="center" valign="top"><a href="docs/components/TextField.md"><img src="docs/screenshots/css/TextField-blanc.png" width="240" alt="TextField"><br><b>TextField</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Checkbox.md"><img src="docs/screenshots/css/Checkbox-blanc.png" width="240" alt="Checkbox"><br><b>Checkbox</b></a></td>
<td align="center" valign="top"><a href="docs/components/Radio.md"><img src="docs/screenshots/css/Radio-blanc.png" width="240" alt="Radio"><br><b>Radio</b></a></td>
<td align="center" valign="top"><a href="docs/components/Toggle.md"><img src="docs/screenshots/css/Toggle-blanc.png" width="240" alt="Toggle"><br><b>Toggle</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Select.md"><img src="docs/screenshots/css/Select-blanc.png" width="240" alt="Select"><br><b>Select</b></a></td>
<td align="center" valign="top"><a href="docs/components/Textarea.md"><img src="docs/screenshots/css/Textarea-blanc.png" width="240" alt="Textarea"><br><b>Textarea</b></a></td>
<td align="center" valign="top"><a href="docs/components/Slider.md"><img src="docs/screenshots/css/Slider-blanc.png" width="240" alt="Slider"><br><b>Slider</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/SpinBox.md"><img src="docs/screenshots/css/SpinBox-blanc.png" width="240" alt="SpinBox"><br><b>SpinBox</b></a></td>
<td align="center" valign="top"><a href="docs/components/ComboBox.md"><img src="docs/screenshots/css/ComboBox-blanc.png" width="240" alt="ComboBox"><br><b>ComboBox</b></a></td>
<td align="center" valign="top"><a href="docs/components/Dial.md"><img src="docs/screenshots/css/Dial-blanc.png" width="240" alt="Dial"><br><b>Dial</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Label.md"><img src="docs/screenshots/css/Label-blanc.png" width="240" alt="Label"><br><b>Label</b></a></td>
<td align="center" valign="top"><a href="docs/components/Chip.md"><img src="docs/screenshots/css/Chip-blanc.png" width="240" alt="Chip"><br><b>Chip</b></a></td>
<td align="center" valign="top"><a href="docs/components/Banner.md"><img src="docs/screenshots/css/Banner-blanc.png" width="240" alt="Banner"><br><b>Banner</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/ProgressBar.md"><img src="docs/screenshots/css/ProgressBar-blanc.png" width="240" alt="ProgressBar"><br><b>ProgressBar</b></a></td>
<td align="center" valign="top"><a href="docs/components/CounterLabel.md"><img src="docs/screenshots/css/CounterLabel-blanc.png" width="240" alt="CounterLabel"><br><b>CounterLabel</b></a></td>
<td align="center" valign="top"><a href="docs/components/StateLabel.md"><img src="docs/screenshots/css/StateLabel-blanc.png" width="240" alt="StateLabel"><br><b>StateLabel</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Timeline.md"><img src="docs/screenshots/css/Timeline-blanc.png" width="240" alt="Timeline"><br><b>Timeline</b></a></td>
<td align="center" valign="top"><a href="docs/components/Spinner.md"><img src="docs/screenshots/css/Spinner-blanc.png" width="240" alt="Spinner"><br><b>Spinner</b></a></td>
<td align="center" valign="top"><a href="docs/components/LoadingDots.md"><img src="docs/screenshots/css/LoadingDots-blanc.png" width="240" alt="LoadingDots"><br><b>LoadingDots</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Skeleton.md"><img src="docs/screenshots/css/Skeleton-blanc.png" width="240" alt="Skeleton"><br><b>Skeleton</b></a></td>
<td align="center" valign="top"><a href="docs/components/Card.md"><img src="docs/screenshots/css/Card-blanc.png" width="240" alt="Card"><br><b>Card</b></a></td>
<td align="center" valign="top"><a href="docs/components/LCDNumber.md"><img src="docs/screenshots/css/LCDNumber-blanc.png" width="240" alt="LCDNumber"><br><b>LCDNumber</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Dialog.md"><img src="docs/screenshots/css/Dialog-blanc.png" width="240" alt="Dialog"><br><b>Dialog</b></a></td>
<td align="center" valign="top"><a href="docs/components/Frame.md"><img src="docs/screenshots/css/Frame-blanc.png" width="240" alt="Frame"><br><b>Frame</b></a></td>
<td align="center" valign="top"><a href="docs/components/GroupBox.md"><img src="docs/screenshots/css/GroupBox-blanc.png" width="240" alt="GroupBox"><br><b>GroupBox</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/ScrollBar.md"><img src="docs/screenshots/css/ScrollBar-blanc.png" width="240" alt="ScrollBar"><br><b>ScrollBar</b></a></td>
<td align="center" valign="top"><a href="docs/components/Splitter.md"><img src="docs/screenshots/css/Splitter-blanc.png" width="240" alt="Splitter"><br><b>Splitter</b></a></td>
<td align="center" valign="top"><a href="docs/components/ToolTip.md"><img src="docs/screenshots/css/ToolTip-blanc.png" width="240" alt="ToolTip"><br><b>ToolTip</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/SizeGrip.md"><img src="docs/screenshots/css/SizeGrip-blanc.png" width="240" alt="SizeGrip"><br><b>SizeGrip</b></a></td>
<td align="center" valign="top"><a href="docs/components/StatusBar.md"><img src="docs/screenshots/css/StatusBar-blanc.png" width="240" alt="StatusBar"><br><b>StatusBar</b></a></td>
<td align="center" valign="top"><a href="docs/components/StackedWidget.md"><img src="docs/screenshots/css/StackedWidget-blanc.png" width="240" alt="StackedWidget"><br><b>StackedWidget</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/ToolBox.md"><img src="docs/screenshots/css/ToolBox-blanc.png" width="240" alt="ToolBox"><br><b>ToolBox</b></a></td>
<td align="center" valign="top"><a href="docs/components/MobileScreen.md"><img src="docs/screenshots/css/MobileScreen-blanc.png" width="240" alt="MobileScreen"><br><b>MobileScreen</b></a></td>
<td align="center" valign="top"><a href="docs/components/RubberBand.md"><img src="docs/screenshots/css/RubberBand-blanc.png" width="240" alt="RubberBand"><br><b>RubberBand</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/AppBar.md"><img src="docs/screenshots/css/AppBar-blanc.png" width="240" alt="AppBar"><br><b>AppBar</b></a></td>
<td align="center" valign="top"><a href="docs/components/ScrollArea.md"><img src="docs/screenshots/css/ScrollArea-blanc.png" width="240" alt="ScrollArea"><br><b>ScrollArea</b></a></td>
<td align="center" valign="top"><a href="docs/components/BottomNav.md"><img src="docs/screenshots/css/BottomNav-blanc.png" width="240" alt="BottomNav"><br><b>BottomNav</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/ListItem.md"><img src="docs/screenshots/css/ListItem-blanc.png" width="240" alt="ListItem"><br><b>ListItem</b></a></td>
<td align="center" valign="top"><a href="docs/components/FAB.md"><img src="docs/screenshots/css/FAB-blanc.png" width="240" alt="FAB"><br><b>FAB</b></a></td>
<td align="center" valign="top"><a href="docs/components/ListSection.md"><img src="docs/screenshots/css/ListSection-blanc.png" width="240" alt="ListSection"><br><b>ListSection</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/BottomSheet.md"><img src="docs/screenshots/css/BottomSheet-blanc.png" width="240" alt="BottomSheet"><br><b>BottomSheet</b></a></td>
<td align="center" valign="top"><a href="docs/components/AlertSheet.md"><img src="docs/screenshots/css/AlertSheet-blanc.png" width="240" alt="AlertSheet"><br><b>AlertSheet</b></a></td>
<td align="center" valign="top"><a href="docs/components/ActionSheet.md"><img src="docs/screenshots/css/ActionSheet-blanc.png" width="240" alt="ActionSheet"><br><b>ActionSheet</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/SearchBar.md"><img src="docs/screenshots/css/SearchBar-blanc.png" width="240" alt="SearchBar"><br><b>SearchBar</b></a></td>
<td align="center" valign="top"><a href="docs/components/InfoButton.md"><img src="docs/screenshots/css/InfoButton-blanc.png" width="240" alt="InfoButton"><br><b>InfoButton</b></a></td>
<td align="center" valign="top"><a href="docs/components/Snackbar.md"><img src="docs/screenshots/css/Snackbar-blanc.png" width="240" alt="Snackbar"><br><b>Snackbar</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/ChipGroup.md"><img src="docs/screenshots/css/ChipGroup-blanc.png" width="240" alt="ChipGroup"><br><b>ChipGroup</b></a></td>
<td align="center" valign="top"><a href="docs/components/KeyboardFooter.md"><img src="docs/screenshots/css/KeyboardFooter-blanc.png" width="240" alt="KeyboardFooter"><br><b>KeyboardFooter</b></a></td>
<td align="center" valign="top"><a href="docs/components/MobileNavigator.md"><img src="docs/screenshots/css/MobileNavigator-blanc.png" width="240" alt="MobileNavigator"><br><b>MobileNavigator</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Carousel.md"><img src="docs/screenshots/css/Carousel-blanc.png" width="240" alt="Carousel"><br><b>Carousel</b></a></td>
<td align="center" valign="top"><a href="docs/components/WheelPicker.md"><img src="docs/screenshots/css/WheelPicker-blanc.png" width="240" alt="WheelPicker"><br><b>WheelPicker</b></a></td>
<td align="center" valign="top"><a href="docs/components/ReorderList.md"><img src="docs/screenshots/css/ReorderList-blanc.png" width="240" alt="ReorderList"><br><b>ReorderList</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/HoldMenu.md"><img src="docs/screenshots/css/HoldMenu-blanc.png" width="240" alt="HoldMenu"><br><b>HoldMenu</b></a></td>
<td align="center" valign="top"><a href="docs/components/ImageViewer.md"><img src="docs/screenshots/css/ImageViewer-blanc.png" width="240" alt="ImageViewer"><br><b>ImageViewer</b></a></td>
<td align="center" valign="top"><a href="docs/components/Widget.md"><img src="docs/screenshots/css/Widget-blanc.png" width="240" alt="Widget"><br><b>Widget</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/StatWidget.md"><img src="docs/screenshots/css/StatWidget-blanc.png" width="240" alt="StatWidget"><br><b>StatWidget</b></a></td>
<td align="center" valign="top"><a href="docs/components/ListWidget.md"><img src="docs/screenshots/css/ListWidget-blanc.png" width="240" alt="ListWidget"><br><b>ListWidget</b></a></td>
<td align="center" valign="top"><a href="docs/components/ProgressWidget.md"><img src="docs/screenshots/css/ProgressWidget-blanc.png" width="240" alt="ProgressWidget"><br><b>ProgressWidget</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/ActionsWidget.md"><img src="docs/screenshots/css/ActionsWidget-blanc.png" width="240" alt="ActionsWidget"><br><b>ActionsWidget</b></a></td>
<td align="center" valign="top"><a href="docs/components/SegmentedControl.md"><img src="docs/screenshots/css/SegmentedControl-blanc.png" width="240" alt="SegmentedControl"><br><b>SegmentedControl</b></a></td>
<td align="center" valign="top"><a href="docs/components/Tabs.md"><img src="docs/screenshots/css/Tabs-blanc.png" width="240" alt="Tabs"><br><b>Tabs</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/UnderlineNav.md"><img src="docs/screenshots/css/UnderlineNav-blanc.png" width="240" alt="UnderlineNav"><br><b>UnderlineNav</b></a></td>
<td align="center" valign="top"><a href="docs/components/TabBar.md"><img src="docs/screenshots/css/TabBar-blanc.png" width="240" alt="TabBar"><br><b>TabBar</b></a></td>
<td align="center" valign="top"><a href="docs/components/Avatar.md"><img src="docs/screenshots/css/Avatar-blanc.png" width="240" alt="Avatar"><br><b>Avatar</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/AvatarStack.md"><img src="docs/screenshots/css/AvatarStack-blanc.png" width="240" alt="AvatarStack"><br><b>AvatarStack</b></a></td>
<td align="center" valign="top"><a href="docs/components/MotionScope.md"><img src="docs/screenshots/css/MotionScope-blanc.png" width="240" alt="MotionScope"><br><b>MotionScope</b></a></td>
<td align="center" valign="top"><a href="docs/components/Motion.md"><img src="docs/screenshots/css/Motion-blanc.png" width="240" alt="Motion"><br><b>Motion</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Presence.md"><img src="docs/screenshots/css/Presence-blanc.png" width="240" alt="Presence"><br><b>Presence</b></a></td>
<td align="center" valign="top"><a href="docs/components/Stagger.md"><img src="docs/screenshots/css/Stagger-blanc.png" width="240" alt="Stagger"><br><b>Stagger</b></a></td>
<td align="center" valign="top"><a href="docs/components/Swap.md"><img src="docs/screenshots/css/Swap-blanc.png" width="240" alt="Swap"><br><b>Swap</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/Collapse.md"><img src="docs/screenshots/css/Collapse-blanc.png" width="240" alt="Collapse"><br><b>Collapse</b></a></td>
<td align="center" valign="top"><a href="docs/components/CountUp.md"><img src="docs/screenshots/css/CountUp-blanc.png" width="240" alt="CountUp"><br><b>CountUp</b></a></td>
<td align="center" valign="top"><a href="docs/components/Typewriter.md"><img src="docs/screenshots/css/Typewriter-blanc.png" width="240" alt="Typewriter"><br><b>Typewriter</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/TextReveal.md"><img src="docs/screenshots/css/TextReveal-blanc.png" width="240" alt="TextReveal"><br><b>TextReveal</b></a></td>
<td align="center" valign="top"><a href="docs/components/Burst.md"><img src="docs/screenshots/css/Burst-blanc.png" width="240" alt="Burst"><br><b>Burst</b></a></td>
<td align="center" valign="top"><a href="docs/components/ListView.md"><img src="docs/screenshots/css/ListView-blanc.png" width="240" alt="ListView"><br><b>ListView</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/TreeView.md"><img src="docs/screenshots/css/TreeView-blanc.png" width="240" alt="TreeView"><br><b>TreeView</b></a></td>
<td align="center" valign="top"><a href="docs/components/TableView.md"><img src="docs/screenshots/css/TableView-blanc.png" width="240" alt="TableView"><br><b>TableView</b></a></td>
<td align="center" valign="top"><a href="docs/components/ColumnView.md"><img src="docs/screenshots/css/ColumnView-blanc.png" width="240" alt="ColumnView"><br><b>ColumnView</b></a></td>
</tr>
<tr>
<td align="center" valign="top"><a href="docs/components/UndoView.md"><img src="docs/screenshots/css/UndoView-blanc.png" width="240" alt="UndoView"><br><b>UndoView</b></a></td>
</tr>
</table>

<!-- gallery:end -->

## Design system

[design-system/](design-system/README.md) is a copy of the Purrimer design system on claude.ai, which is the source of
truth for the tokens and the guidelines.

| File | What it covers |
| --- | --- |
| [README.md](design-system/README.md) | Voice, colour, type, spacing, states, icons and the component list |
| [animations.md](design-system/animations.md) | Sleepy and playful motion, and the animation catalog |
| [mobile.md](design-system/mobile.md) | Phone layouts, touch, gestures and home-screen widgets |
| [sound.md](design-system/sound.md) | When components make a sound, and how to turn it off |
| [platforms.md](design-system/platforms.md) | Token names and limits on each native toolkit |
| `components/<Name>/` | Guidelines and a live preview for each component |
| `api/` | [Every token](design-system/api/tokens.md), [every icon](design-system/api/icons.md) and the React props |
| `components/bundle.js`, `bundle.css`, `index.d.ts` | The React implementation that the previews use |

Do not edit these files here: change the design system, then sync. `exports/fonts/ttf/` is left out because those fonts
keep names that their licences reserve, see [NOTICE.md](NOTICE.md).

### Sync from the design system

1. Save the result of the artifact tool `list_files` to a file, `listing.json` here.
2. Run `uv run scripts/sync_design_system.py status listing.json`. It prints the files to download.
3. Download them with `read_file` into one folder. The file names do not matter.
4. Run `uv run scripts/sync_design_system.py apply listing.json FOLDER`. It updates `design-system/` and `tokens/`, and
   bumps the patch version.
5. Run `uv run scripts/showcase.py docs` and `uv run pytest`.

A merge into master then releases the new version, because the packages ship these docs. `scripts/sync_tokens.py` takes
only the tokens and fonts.

## Install the generator

You only need this to change Purrimer or build the packages yourself. The project uses [uv](https://docs.astral.sh/uv/).

```sh
uv sync
uv run purrimer --help
```

To install the command for your user: `uv tool install .` (or `uv tool install git+https://github.com/Advik-B/purrimer-build`).

## Build

```sh
uv run purrimer build --clean
uv run purrimer build --targets css,svelte --out web-dist
uv run purrimer build --only Button,Card --targets qtquick
```

| Option | Default | Meaning |
| --- | --- | --- |
| `--tokens` | `tokens/tokens.json` | Token file exported from the Purrimer design system |
| `--fonts` | `tokens/fonts` | Variable WOFF2 fonts named in the token file |
| `--docs` | `docs/components` | Component pages to put in the packages |
| `--design-system` | `design-system` | Design system files to put in the packages |
| `--out` | `dist` | Output folder |
| `--targets` | `all` | Comma-separated targets |
| `--only` | | Comma-separated component names |
| `--clean` | | Delete the output folder first |
| `--avalonia-namespace` | `Advik.Purrimer.Avalonia` | C# namespace of the generated Avalonia classes |
| `--avalonia-assembly` | `Advik.Purrimer.Avalonia` | Assembly name in `avares://` URIs |

`purrimer components` prints which targets each component supports. A build also writes `docs/<target>/` and a copy of
`design-system/` to the output folder. It skips a docs folder that does not exist, so you can build from your own
tokens without them.

## Using the build output

This is for the folders that `purrimer build` writes. The packages above wrap the same files.

**CSS.** Copy `fonts/woff2/` next to `css/` and set `data-theme` on `<html>` to `noir`, `light` (Latte) or `dark`
(Mocha); without it you get Blanc. Then pick one of the two flavours:

- **Classes.** Link `css/purrimer.css` and `css/purrimer-components.css`. They only style the `pm-*` and `.text-*`
  classes and never touch plain elements, so they sit alongside your own CSS or a framework. The Svelte and Solid
  targets use this flavour.
- **Classless.** Link `css/purrimer-classless.css` on its own. Like Pico's classless build, it styles semantic HTML
  directly: the page, headings and text, tables, and the elements below. Components with no HTML element, such as
  Chip or Tabs, need the class flavour.

| Element | Looks like |
| --- | --- |
| `<button>`, `<input type="button\|reset">`, `role="button"` | Button; `type="submit"` is the primary one |
| `<label>Name <input></label>`, `<textarea>`, `<small>` under the input | TextField; `aria-invalid="true"` shows an error |
| `<input type="checkbox">`, `<input type="radio">` inside a `<label>` | Checkbox and Radio |
| `<input type="checkbox" role="switch">` | Toggle |
| `<select>` | Select |
| `<input type="search">` | SearchBar |
| `<progress>` | ProgressBar; without `value` it sweeps |
| `<article>` with an optional `<header>` and `<footer>` | Card |
| `<dialog>` with `<header>`, content and a `<footer>` of buttons | Dialog; open it with `showModal()` for the scrim |

**Svelte and Solid.** Install `@advikwastaken/purrimer-svelte` or `@advikwastaken/purrimer-solid` (see [Releases](#releases)) or
copy the folder into your source tree, import `purrimer.css` and `purrimer-components.css` once
at the app root, and import components from its `index.ts`. Solid targets 2.x (`jsxImportSource: "@solidjs/web"`).

**PySide6.**

```python
from purrimer_qt import apply
from purrimer_qt.components import Button, TextField

apply(app, "noir")  # or "light" (Latte), "dark" (Mocha)
layout.addWidget(Button("Save", "primary", leading_icon="check"))
```

Painted widgets repaint when `theme.changed` fires. Native widgets get their look from the QSS file.

**Qt Quick.** Add `qtquick/` to the QML import path and `import Purrimer`. Set `Purrimer.theme` to `"noir"`,
`"light"` or `"dark"`. Card, FAB
and Dialog shadows use `RectangularShadow`, so Qt 6.9 or later is required.

**Avalonia.** Install the `Advik.Purrimer.Avalonia` NuGet package (see [Releases](#releases)), reference
`avalonia/Advik.Purrimer.Avalonia.csproj`, or add `avalonia/Purrimer/` to your own project (fonts as `AvaloniaResource`). Then merge
`Purrimer.axaml`, `Icons.axaml` and `Controls.axaml` into `Application.Resources`. Switch themes with
`RequestedThemeVariant = PurrimerThemes.Noir`. The built-in Button, CheckBox, RadioButton, ToggleSwitch, ProgressBar
and TabControl get Purrimer as their default theme; the other components are `pm:` controls.

**Slint.** Rust projects can add the `advik` crate with `features = ["purrimer-slint"]` and register
`advik::purrimer_slint::library()` in `build.rs`. Import from `slint/purrimer-components.slint` and set `Purrimer.theme = PurrimerTheme.noir` (or `latte`,
`mocha`). Icons are path commands such as `PurrimerIcons.search-16`. Set
`default-font-family: Purrimer.text-body-medium.font-family` on your `Window` so plain `Text` uses Purrimer Sans (the native name for Mona Sans).

**Overlays.** Dialog, BottomSheet and Snackbar on Avalonia and Slint, and BottomSheet and Snackbar on PySide6, draw
inside their parent: place them last in a panel that covers the window or screen. The PySide6 Dialog is a `QDialog`;
show it with `open()` or `exec()`. On Qt Quick all three are popups on the window overlay.

## Enum props

A prop with `type = "enum"` in `component.toml` becomes a named enum type, `<Component><Prop>` (`TextRevealBy`), or
the name its `enum` key gives when components pass the value to each other (`MotionKind`, `SheetTone`, `WidgetSize`).
An empty value means "not set" and becomes the member `Auto`.

| Target | Type | Example |
| --- | --- | --- |
| Avalonia | C# `enum`, in XAML by member name | `By="Letter"`, `TextRevealBy.Letter`; `.ToValue()` gives `"letter"` |
| Slint and Rust | Slint `enum`, exported from `purrimer-components.slint` | `by: TextRevealBy.letter;` |
| Qt Widgets | `StrEnum` in `purrimer_qt.enums`; members are strings | `by=TextRevealBy.LETTER` |
| Svelte and Solid | a const object and a union type of the same name | `by={TextRevealBy.Letter}` or `by="letter"` |
| Qt Quick | strings | `by: "letter"` |

Qt Quick keeps strings: an enum declared in QML is an int and a property cannot take its type, so it would lose the
check the other targets get.

## Adding a component

A component is a folder under `src/purrimer_build/templates/components/` with a `component.toml` and one template per
layer:

| Layer file | Used by |
| --- | --- |
| `web.css.j2` | css, svelte, solid |
| `svelte.svelte.j2` | svelte |
| `solid.tsx.j2` | solid |
| `pyside.py.j2` | qtwidgets |
| `qml.qml.j2` | qtquick |
| `avalonia.axaml.j2` | avalonia |
| `avalonia.cs.j2` | avalonia, only when Avalonia has no matching control |
| `slint.slint.j2` | slint |

```sh
uv run purrimer new DatePicker --group Forms
uv run purrimer components
```

Add `examples/DatePicker/` too, with one example per target (see [Examples and screenshots](#examples-and-screenshots));
the tests fail without it. A target skips a component that lacks its layers and says so in the build output. Pass `--components-dir path` to
keep components outside this repository; a folder there with the same name as a built-in one replaces it.

## Template rules

- Refer to tokens with the `tok` filter: `{{ "bgColor-default" | tok }}`. Each target renders it in its own syntax
  (`var(--bgColor-default)`, `Purrimer.bgColorDefault`, `{DynamicResource PmBgColorDefault}`, and so on). An unknown
  token name fails the build.
- `px("name")` and `ms("name")` give raw numbers. Avalonia templates also have `tokx(name, suffix)` for keys such as
  `PmTextTitleSmallFontSize` and `font("sans")` for font families.
- Jinja comments are `{## ##}`, because Svelte uses `{#if}`.
- Never write `{{` in generated code. In JSX use `{ {` or a named object.
- `c` is the component: `c.name`, `c.summary`, `c.spec.props.<prop>.default`.
- Type enum props with their enum, never a string: `etype(c, "size")` is the type name, `ev(c, "size", "small")` one
  value in the target's syntax and `edefault(c, "size")` the default. The tests fail on an enum prop declared as a
  string on Avalonia, Slint, Qt Widgets, Svelte or Solid.
- Every generated file starts with the "Generated by purrimer-build" note; the tests check for it.

## Checks

```sh
uv run ruff check
uv run ruff format --check
uv run pytest
```

The tests build every target once and check names, coverage and output, plus the bugs that the examples below
turned up.

## Releases

Pushing a tag such as `v1.2.3` (or merging a version bump in `pyproject.toml`) runs
[release.yml](.github/workflows/release.yml). It builds every target and publishes version 1.2.3 of each package:

| Target | Package | Where |
| --- | --- | --- |
| `avalonia` | `Advik.Purrimer.Avalonia` | GitHub Packages; NuGet.org when the `NUGET_USER` variable is set |
| `css` | `@advikwastaken/purrimer-css` | npmjs.com when the `NPM_PUBLISH` variable is `true` |
| `svelte` | `@advikwastaken/purrimer-svelte` | (same) |
| `solid` | `@advikwastaken/purrimer-solid` | (same) |
| `qtwidgets` | `advik-ui[purrimer-qt]` (imports as `purrimer_qt`) | PyPI when the `PYPI_PUBLISH` variable is `true` |
| `slint` | `advik` crate, feature `purrimer-slint`, and a zip | crates.io when the `CRATES_PUBLISH` variable is `true` |
| `qtquick` | `advik-ui[purrimer-quick]` (imports as `purrimer_quick`), and `advik-purrimer-qtquick-1.2.3.zip` | PyPI as above; the zip is on the GitHub release for C++ |
| `design-system` | `advik-purrimer-design-system-1.2.3.zip` | GitHub release only |

All four registries use trusted publishing, so the repository stores no registry tokens. Add a trusted publisher
for `release.yml` on each registry: NuGet.org (your profile, Trusted Publishing), npmjs.com (each package's
settings), PyPI (a pending publisher works before the project exists) and crates.io (the crate's settings). npm and
crates.io only take a trusted publisher on a package that exists, so the first release of a package there needs a
short-lived `NPM_TOKEN` or `CARGO_REGISTRY_TOKEN` secret. Delete it once the trusted publisher is in place.

Every file also goes on the GitHub release. A tag with a suffix, such as `v1.2.3-preview.1`, makes a prerelease
(npm dist-tag `next`, PyPI `1.2.3rc1`). Package names carry the owner, so the bare name "Purrimer" stays free.

```sh
git tag v0.1.0 && git push origin v0.1.0
```

`purrimer package` does the layout step on its own: it takes a build folder and writes one folder per package
(`package.json`, `pyproject.toml` or `Cargo.toml` and a README around the generated files) plus the zips.
[packaging/compile.sh](packaging/compile.sh) then compiles the Svelte and Solid packages and runs `npm pack`. CI runs
both on every pull request, so a tag does not find a package broken.

```sh
uv run purrimer build --clean
uv run purrimer package --version 0.1.0-dev.1      # dist/ -> packages/
npm ci --prefix packaging && packaging/compile.sh  # packages/tarballs/*.tgz
```

GitHub Packages asks for a personal access token with `read:packages` even for public packages:

```sh
dotnet nuget add source https://nuget.pkg.github.com/Advik-B/index.json -n purrimer -u <github-user> -p <token> --store-password-in-clear-text
dotnet add package Advik.Purrimer.Avalonia
```

## Examples and screenshots

`examples/<Name>/` holds one small example per target: `css.html`, `svelte.svelte`, `solid.tsx`, `qtwidgets.py`,
`qtquick.qml`, `avalonia.axaml` and `slint.slint`, plus `classless.html` where a plain HTML element fits and
`example.toml` with the frame size. `scripts/showcase.py` builds every target, runs each example on its real toolkit
and screenshots it in Blanc and Noir:

```sh
uv sync --group showcase
uv run scripts/showcase.py build
uv run scripts/showcase.py run                      # all targets; or --targets svelte,slint --only Button,Card
uv run scripts/showcase.py docs                     # docs/components/*.md and the README gallery
```

| Target | Checked with | Fails on |
| --- | --- | --- |
| css, classless, svelte, solid | `svelte-check`, `tsc` with Solid 2.0.3, Vite, Playwright and Chromium | console errors or warnings, failed requests, `pm-*` classes with no CSS rule, any class in a classless example |
| qtwidgets | PySide6 6.12, offscreen | any Qt warning |
| qtquick | `pyside6-qmllint`, PySide6 6.12 in a window | any QML warning, the software renderer (it drops shadows) |
| avalonia | `dotnet build -warnaserror`, Avalonia 12.1.5 headless with Skia | XAML errors, Avalonia warnings such as binding errors |
| slint | `slint-viewer` 1.18 `--check` and `--screenshot` | any diagnostic |

Every screenshot must also be more than one flat colour. The run needs Node 24, the .NET 10 SDK and `slint-viewer`
on `PATH`. Screenshots land in `showcase/out/`; only CI writes `docs/screenshots/`, so that pixels do not change
with the machine. On every push to `master`, the Showcase workflow runs all of this on Linux and commits the
screenshots that visibly changed (it ignores one-step anti-aliasing noise) and the docs; on pull requests it only runs
the checks.

## Licences

purrimer-build is MIT licensed, see [LICENSE](LICENSE). See [NOTICE.md](NOTICE.md) for Octicons and the fonts,
including why native targets use Purrimer names for Mona Sans and Quicksand.
