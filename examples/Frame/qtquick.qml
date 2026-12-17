import QtQuick
import Purrimer

Column {
    width: 328
    spacing: 12
    Frame {
        width: parent.width
        shadow: "raised"
        Text { text: "Raised panel"; color: Purrimer.fgColorDefault; font: Purrimer.textBodyMedium }
    }
    Frame { width: parent.width; shape: "hLine" }
    Frame {
        width: parent.width
        shape: "panel"
        shadow: "sunken"
        Text { text: "Sunken well"; color: Purrimer.fgColorDefault; font: Purrimer.textBodyMedium }
    }
}
