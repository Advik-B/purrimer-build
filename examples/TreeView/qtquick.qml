pragma ComponentBehavior: Bound
import QtQuick
import Purrimer

TreeView {
    width: 328
    height: 188
    label: "Project"
    expanded: ["src"]
    selected: "index"
    columns: [{ label: "Name" }, { label: "Size", width: 72, align: "right" }]
    nodes: [
        { id: "src", label: "src", icon: "file-directory", openIcon: "file-directory-open-fill", children: [
            { id: "components", label: "components", icon: "file-directory", children: [{ label: "Button.qml", icon: "file-code" }] },
            { id: "index", label: "index.qml", icon: "file-code", columns: ["2 KB"] },
            { id: "theme", label: "Theme.qml", icon: "file-code", columns: ["6 KB"] }
        ] },
        { id: "readme", label: "README.md", icon: "file", columns: ["4 KB"] }
    ]
}
