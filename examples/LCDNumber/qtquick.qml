import QtQuick
import Purrimer

Column {
    spacing: 12
    LCDNumber { value: "12:45"; digitCount: 4; label: "Time" }
    LCDNumber { value: 255; mode: "hex"; digitCount: 4; segmentStyle: "outline"; label: "Register" }
    LCDNumber { value: -42.5; digitCount: 5; segmentStyle: "flat"; height: 32; label: "Offset" }
}
