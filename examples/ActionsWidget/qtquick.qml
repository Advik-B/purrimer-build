import QtQuick
import Purrimer

Column {
    id: home
    spacing: 16
    readonly property var actions: [
        { icon: "plus", label: "New note" },
        { icon: "search", label: "Search" },
        { icon: "image", label: "Photo" },
        { icon: "bell", label: "Reminder" }
    ]

    ActionsWidget {
        accessibleName: "Notes shortcuts"
        actions: home.actions
        onTriggered: (index) => console.log("run", home.actions[index].label)
    }
    ActionsWidget {
        size: "medium"
        tone: "tinted"
        title: "Notes"
        icon: "pencil"
        actions: home.actions
    }
}
