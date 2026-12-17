import QtQuick
import Purrimer

TabBar {
    width: 488
    height: 128
    label: "Open files"
    tabsClosable: true
    addButton: true
    tabs: [
        { label: "README.md", icon: "file", modified: true },
        { label: "theme.ts", icon: "file-code" },
        { label: "Notes", icon: "note" }
    ]

    Text {
        text: "Install the package, then import the theme once."
        color: Purrimer.fgColorDefault
        font: Purrimer.textBodyMedium
    }
    Text {
        text: "export const theme = createTheme();"
        color: Purrimer.fgColorDefault
        font: Purrimer.textBodyMedium
    }
    Text {
        text: "Ship the dark palette next week."
        color: Purrimer.fgColorDefault
        font: Purrimer.textBodyMedium
    }
}
