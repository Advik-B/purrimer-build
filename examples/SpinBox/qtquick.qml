import QtQuick
import Purrimer

Row {
    spacing: 16
    Column {
        spacing: 12
        SpinBox { width: 140; label: "Copies"; value: 3; min: 1; max: 20 }
        SpinBox { width: 140; label: "Line height"; value: 1.5; min: 1; max: 3; step: 0.1; decimals: 1; suffix: " em" }
        SpinBox {
            width: 140; label: "Auto-save"; value: 0; max: 60; step: 5; suffix: " min"
            specialValueText: "Never"; caption: "How often drafts save."
        }
    }
    // In a touch scope it is a stepper.
    Item {
        property bool pmTouchScope: true
        width: guests.width
        height: guests.height
        SpinBox { id: guests; width: 224; label: "Guests"; value: 2; min: 1; max: 12; onMoved: (v) => console.log(v) }
    }
}
