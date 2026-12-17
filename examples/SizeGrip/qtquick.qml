import QtQuick
import Purrimer

Rectangle {
    id: panel
    property size from
    width: 240
    height: 96
    radius: 6
    color: Purrimer.bgColorMuted
    border.color: Purrimer.borderColorDefault
    SizeGrip {
        anchors.right: parent.right
        anchors.bottom: parent.bottom
        anchors.margins: 2
        label: "Resize panel"
        onResizeStarted: panel.from = Qt.size(panel.width, panel.height)
        onResized: (dx, dy) => {
            panel.width = Math.max(120, panel.from.width + dx);
            panel.height = Math.max(64, panel.from.height + dy);
        }
    }
}
