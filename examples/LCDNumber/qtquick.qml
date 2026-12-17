import QtQuick
import Purrimer

Row {
    spacing: 16
    LCDNumber { value: 1234; digitCount: 4; label: "Count" }
    LCDNumber { value: 255; digitCount: 4; mode: "hex"; label: "Level" }
}
