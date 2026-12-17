import QtQuick
import Purrimer

Column {
    width: 320
    spacing: 12
    component Page: Rectangle {
        id: page
        property string title
        property string text
        width: 320
        height: 76
        radius: 6
        color: Purrimer.bgColorMuted
        border.color: Purrimer.borderColorDefault
        Column {
            x: 16
            y: 16
            Text { text: page.title; font.family: Purrimer.textBodyMedium.family; font.pixelSize: 14; font.weight: Font.DemiBold; color: Purrimer.fgColorDefault }
            Text { text: page.text; font: Purrimer.textBodyMedium; color: Purrimer.fgColorMuted }
        }
    }
    Text { text: "Page 2 of 3"; font.family: Purrimer.textBodyMedium.family; font.pixelSize: 14; font.weight: Font.DemiBold; color: Purrimer.fgColorDefault }
    StackedWidget {
        width: 320
        currentIndex: 1
        Page { title: "General"; text: "Name and language." }
        Page { title: "Appearance"; text: "Theme, density and motion." }
        Page { title: "Shortcuts"; text: "Keys for every command." }
    }
}
