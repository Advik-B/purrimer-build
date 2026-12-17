pragma ComponentBehavior: Bound
import QtQuick
import Purrimer

RubberBand {
    id: area
    width: 304
    height: 104
    geometry: Qt.rect(56, 24, 120, 56)
    property var picked: ["whiskers", "mochi", "pebble", "noodle"]
    onSelectionEnded: (band, keys) => picked = keys

    Repeater {
        model: ["Whiskers", "Mochi", "Biscuit", "Pebble", "Noodle", "Tofu"]
        Rectangle {
            required property string modelData
            required property int index
            objectName: modelData.toLowerCase()
            x: (index % 3) * 104
            y: Math.floor(index / 3) * 56
            width: 96
            height: 48
            radius: 6
            color: area.picked.indexOf(objectName) >= 0 ? Purrimer.bgColorAccentMuted : Purrimer.bgColorMuted
            Text {
                anchors.centerIn: parent
                text: parent.modelData
                color: Purrimer.fgColorDefault
                font: Purrimer.textBodyMedium
            }
        }
    }
}
