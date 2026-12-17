import QtQuick
import QtQuick.Templates as T
import Purrimer

Rectangle {
    width: 440
    height: 168
    color: "transparent"
    border.color: Purrimer.borderColorDefault
    radius: 6
    Splitter {
        anchors.fill: parent
        anchors.margins: 1
        Text { T.SplitView.preferredWidth: 130; T.SplitView.minimumWidth: 48; padding: 12; text: "Files"; color: Purrimer.fgColorMuted; font.pixelSize: 14 }
        Splitter {
            orientation: Qt.Vertical
            Text { T.SplitView.preferredHeight: 96; T.SplitView.minimumHeight: 48; padding: 12; text: "Editor"; color: Purrimer.fgColorDefault; font.pixelSize: 14 }
            Text { T.SplitView.fillHeight: true; T.SplitView.minimumHeight: 48; padding: 12; text: "Terminal"; color: Purrimer.fgColorMuted; font.pixelSize: 14 }
        }
    }
}
