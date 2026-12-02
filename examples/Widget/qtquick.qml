import QtQuick
import Purrimer

Column {
    spacing: 16

    component Summary: Column {
        property string headline
        property string detail
        anchors.bottom: parent.bottom
        width: parent.width
        Text { text: parent.headline; width: parent.width; wrapMode: Text.Wrap; font: Purrimer.textTitleSmall; color: Purrimer.fgColorDefault }
        Text { text: parent.detail; width: parent.width; wrapMode: Text.Wrap; font: Purrimer.textBodyMedium; color: Purrimer.fgColorMuted }
    }

    Row {
        spacing: 22
        Widget {
            title: "Next up"
            icon: "calendar"
            interactive: true
            onClicked: console.log("open agenda")
            Summary { headline: "Design review"; detail: "14:30 · Room 2" }
        }
        Widget {
            tone: "tinted"
            title: "Streak"
            icon: "star"
            interactive: true
            Summary { headline: "Nine days"; detail: "Keep it going tonight." }
        }
    }
    Widget {
        size: "medium"
        title: "Purrimer"
        icon: "repo"
        headerTrailing: "Updated 9:41"
        interactive: true
        Summary { headline: "3 reviews wait on you"; detail: "The oldest has waited two hours." }
    }
}
