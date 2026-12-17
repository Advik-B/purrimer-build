import QtQuick
import Purrimer

Row {
    spacing: 4
    ToolButton { anchors.verticalCenter: parent.verticalCenter; label: "Bold"; iconName: "bold"; checkable: true; checked: true }
    ToolButton { anchors.verticalCenter: parent.verticalCenter; label: "Italic"; iconName: "italic"; checkable: true }
    ToolButton { anchors.verticalCenter: parent.verticalCenter; label: "Link"; iconName: "link" }
    ToolButton { anchors.verticalCenter: parent.verticalCenter; label: "Paste"; iconName: "paste"; buttonStyle: "textBesideIcon"; hasMenu: true }
    ToolButton { anchors.verticalCenter: parent.verticalCenter; label: "Copy"; iconName: "copy"; buttonStyle: "textUnderIcon" }
    ToolButton { anchors.verticalCenter: parent.verticalCenter; label: "Undo"; iconName: "undo"; autoRaise: false }
    ToolButton { anchors.verticalCenter: parent.verticalCenter; label: "Redo"; iconName: "redo"; enabled: false }
}
