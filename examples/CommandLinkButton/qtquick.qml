import QtQuick
import Purrimer

Column {
    width: 328
    spacing: 4
    CommandLinkButton {
        width: parent.width
        title: "Create a new project"
        description: "Start from an empty folder with the default settings."
        onClicked: console.log("new")
    }
    CommandLinkButton {
        width: parent.width
        title: "Open an existing project"
        description: "Pick a folder that already has a project file."
    }
    CommandLinkButton {
        width: parent.width
        title: "Restore from backup"
        description: "No backups were found on this computer."
        enabled: false
    }
}
