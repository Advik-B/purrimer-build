import QtQuick
import Purrimer

Item {
    width: 460
    height: 60
    ToolBar {
        x: 4
        y: 4
        label: "Formatting"
        movable: true
        floating: true
        items: [
            { label: "Undo", icon: "undo" },
            { label: "Redo", icon: "redo" },
            { separator: true },
            { label: "Bold", icon: "bold", checkable: true, checked: true },
            { label: "Italic", icon: "italic", checkable: true },
            { label: "Code", icon: "code" },
            { label: "Link", icon: "link" },
            { separator: true },
            { label: "Comment", icon: "comment", buttonStyle: "textBesideIcon" }
        ]
    }
}
