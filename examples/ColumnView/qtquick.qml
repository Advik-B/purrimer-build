import QtQuick
import Purrimer

ColumnView {
    width: 648
    height: 168
    label: "Project"
    columnWidth: 160
    path: ["src", "components", "button"]
    nodes: [
        { id: "src", label: "src", icon: "file-directory", children: [
            { id: "components", label: "components", icon: "file-directory", children: [
                { id: "button", label: "Button.qml", icon: "file-code", columns: ["Qt Quick component", "4 KB"] },
                { id: "dial", label: "Dial.qml", icon: "file-code" }
            ] },
            { id: "index", label: "qmldir", icon: "file-code" }
        ] },
        { id: "docs", label: "docs", icon: "file-directory", children: [{ label: "guide.md", icon: "file" }] },
        { id: "readme", label: "README.md", icon: "file" }
    ]
}
