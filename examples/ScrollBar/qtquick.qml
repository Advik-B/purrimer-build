import QtQuick
import Purrimer

Row {
    spacing: 24
    ScrollBar { label: "Canvas, vertical"; value: 30 }
    Column {
        spacing: 16
        ScrollBar { label: "Timeline"; orientation: "horizontal"; length: 240; to: 100; pageStep: 50; value: 50 }
        ScrollBar { label: "Zoom"; orientation: "horizontal"; length: 240; arrows: false }
    }
}
