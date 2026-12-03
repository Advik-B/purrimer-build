import QtQuick
import Purrimer

Column {
    spacing: 12
    Row {
        spacing: 4
        ToolButton { label: "Save"; icon: "download"; buttonStyle: "textUnderIcon"; onClicked: console.log("saved") }
        ToolButton {
            label: "Share"; icon: "upload"; buttonStyle: "textUnderIcon"; popupMode: "delayed"
            menu: [{ label: "Copy link" }, { label: "Email" }, { label: "Export as PDF" }]
        }
        ToolButton { label: "Image"; icon: "image"; buttonStyle: "textUnderIcon"; enabled: false }
    }
    Row {
        spacing: 4
        ToolButton { label: "Bold"; icon: "bold"; checkable: true; checked: true }
        ToolButton { label: "Italic"; icon: "italic"; checkable: true }
        ToolButton { label: "Code"; icon: "code"; checkable: true }
        ToolButton { label: "Back"; arrow: "left" }
        ToolButton { label: "Forward"; arrow: "right" }
        ToolButton {
            label: "Insert"; icon: "plus"; buttonStyle: "textBesideIcon"; autoRaise: false; popupMode: "instant"
            menu: [{ label: "Table" }, { label: "Image" }, { label: "Link" }]
        }
    }
    ToolButton {
        label: "Paste"
        icon: "paste"
        buttonStyle: "textBesideIcon"
        open: true
        menu: [
            { label: "Paste", trailingText: "Ctrl+V" },
            { label: "Paste as plain text", trailingText: "Ctrl+Shift+V" },
            { label: "Paste from history" }
        ]
        onMenuTriggered: (index, item) => console.log("picked", item.label)
    }
}
