import QtQuick
import Purrimer

ToolBox {
    width: 288
    items: [
        { label: "Layers", icon: "stack", count: 3 },
        { label: "Assets", icon: "image" },
        { label: "History", icon: "history" }
    ]

    Text {
        text: "Background, Cat, Shadow"
        color: Purrimer.fgColorDefault
        font: Purrimer.textBodyMedium
    }
    Text {
        text: "12 images, 4 icons"
        color: Purrimer.fgColorDefault
        font: Purrimer.textBodyMedium
    }
    Text {
        text: "Last saved 2 minutes ago"
        color: Purrimer.fgColorDefault
        font: Purrimer.textBodyMedium
    }
}
