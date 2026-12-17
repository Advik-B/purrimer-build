import QtQuick
import Purrimer

ListView {
    width: 308
    height: 168
    label: "Files"
    selected: [0]
    items: [
        { label: "README.md", icon: "file", trailing: "4 KB" },
        { label: "src", icon: "file-directory", description: "12 files" },
        { label: "tokens.json", icon: "file-code", trailing: "18 KB" },
        { label: "LICENSE", icon: "law", trailing: "1 KB", muted: true }
    ]
}
