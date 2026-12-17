import QtQuick
import Purrimer

Column {
    spacing: 16
    SpinBox { width: 200; label: "Copies"; value: 3; from: 1; to: 20 }
    SpinBox { width: 200; label: "Snooze"; value: 15; to: 60; stepSize: 5; suffix: " min"; specialValueText: "Never" }
}
