import QtQuick
import Purrimer

Column {
    width: 368
    spacing: 4
    CommandLinkButton { width: parent.width; title: "Import a project"; description: "Bring in files from a folder or a Git repository." }
    CommandLinkButton { width: parent.width; title: "Start from scratch"; description: "Create an empty project with the default settings." }
}
