import QtQuick
import Purrimer

Column {
    width: 368
    spacing: 16
    DialogButtonBox { width: parent.width; buttons: ["ok", "cancel"]; onAccepted: console.log("accepted") }
    DialogButtonBox { width: parent.width; buttons: ["ok", "apply", "reset", "help"] }
    DialogButtonBox {
        width: parent.width
        buttons: ["save", "discard", "cancel"]
        onClicked: (name, role) => console.log(name, role)
    }
    // In a touch scope the same buttons stack full width, the accepting one last.
    Item {
        property bool pmTouchScope: true
        width: parent.width
        height: touchBox.height
        DialogButtonBox { id: touchBox; width: parent.width; buttons: ["save", "discard", "cancel"] }
    }
}
