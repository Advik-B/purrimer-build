import QtQuick
import Purrimer

Column {
    spacing: 16

    ListWidget {
        title: "Today"
        icon: "checklist"
        interactive: true
        onClicked: console.log("open today")
        items: [
            { label: "Review squircle tabs", meta: "10:00", leading: "git-pull-request" },
            { label: "Pair with Mia", meta: "14:30", leading: "people" },
            { label: "Ship Mocha widgets", meta: "17:00", leading: "package" },
            { label: "Write release note", meta: "18:00", leading: "pencil" },
            { label: "Water the plants", meta: "19:00", leading: "sun" }
        ]
    }
    Row {
        spacing: 22
        ListWidget {
            size: "small"
            title: "Errands"
            icon: "list-unordered"
            interactive: true
            items: [{ label: "Cat food", done: true }, { label: "Train pass" }, { label: "Post office" }]
        }
        ListWidget {
            size: "small"
            title: "Inbox"
            icon: "bell"
            interactive: true
            items: []
            emptyText: "All caught up."
        }
    }
}
