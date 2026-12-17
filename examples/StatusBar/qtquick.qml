import QtQuick
import Purrimer

Rectangle {
    width: 440
    height: 30
    radius: 6
    color: "transparent"
    border.color: Purrimer.borderColorDefault
    clip: true
    StatusBar {
        anchors.fill: parent
        anchors.margins: 1
        message: "Saved 2 minutes ago"
        sizeGrip: true
        Text { text: "3 warnings"; font: Purrimer.textCaption; color: Purrimer.fgColorMuted }
        permanent: [
            Text { text: "Ln 12, Col 4"; font: Purrimer.textCaption; color: Purrimer.fgColorMuted },
            Text { text: "UTF-8"; font: Purrimer.textCaption; color: Purrimer.fgColorMuted }
        ]
    }
}
