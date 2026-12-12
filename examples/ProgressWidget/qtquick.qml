import QtQuick
import Purrimer

Column {
    spacing: 16

    Row {
        spacing: 22
        ProgressWidget {
            title: "Backup"
            icon: "database"
            value: 64
            label: "Photos"
            interactive: true
            onClicked: console.log("open backup")
        }
        ProgressWidget {
            tone: "accent"
            title: "Reading"
            icon: "repo"
            value: 182
            max: 240
            valueText: "76%"
            label: "58 pages left"
            interactive: true
        }
    }
    ProgressWidget {
        size: "medium"
        title: "Release 2.4"
        icon: "package"
        value: 7
        max: 9
        valueText: "7/9"
        label: "Tasks done"
        caption: "Two reviews left before Friday."
        interactive: true
    }
    ProgressWidget {
        size: "medium"
        display: "bar"
        title: "Storage"
        icon: "database"
        value: 38
        max: 50
        valueText: "38 GB"
        label: "of 50 GB used"
        caption: "Photos take the most space."
        interactive: true
    }
}
