import QtQuick
import Purrimer

Column {
    width: 328
    spacing: 16
    GroupBox {
        width: parent.width
        title: "Notifications"
        checkable: true
        Column {
            spacing: 8
            Checkbox { text: "Replies"; checked: true }
            Checkbox { text: "Weekly digest" }
        }
    }
    GroupBox {
        width: parent.width
        title: "Privacy"
        flat: true
        Checkbox { text: "Show my email" }
    }
}
