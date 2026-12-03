import QtQuick
import Purrimer

Row {
    spacing: 24
    ScrollBar { value: 30; pageStep: 25; label: "Scroll the canvas"; onMoved: (v) => console.log(v) }
    Column {
        spacing: 16
        ScrollBar { orientation: "horizontal"; length: 200; value: 60; pageStep: 40; label: "Scroll the timeline" }
        ScrollBar { orientation: "horizontal"; length: 200; arrows: false; pageStep: 10; label: "Zoom" }
        ScrollBar { orientation: "horizontal"; length: 200; value: 40; enabled: false; label: "Scroll the preview" }
    }
}
