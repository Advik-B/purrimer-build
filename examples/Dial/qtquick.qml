import QtQuick
import Purrimer

Row {
    spacing: 32
    Dial { label: "Volume"; value: 62; max: 100; notchesVisible: true }
    Dial { label: "Hue"; value: 210; max: 359; wrapping: true; onMoved: (v) => console.log(v) }
    Dial { label: "Gain"; value: 40; size: 48; enabled: false }
}
