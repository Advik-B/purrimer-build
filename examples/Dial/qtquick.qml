import QtQuick
import Purrimer

Row {
    padding: 8
    spacing: 24
    Dial { label: "Volume"; value: 40; to: 100; notchesVisible: true; anchors.verticalCenter: parent.verticalCenter }
    Dial { label: "Gain"; value: 70; to: 100; size: 80 }
}
