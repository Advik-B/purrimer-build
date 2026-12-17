import QtQuick
import Purrimer

ScrollArea {
    width: 308
    height: 168
    label: "Cat log"

    Column {
        width: parent.width
        spacing: 8
        Repeater {
            model: [
                "Mochi knocked a mug off the desk.",
                "Biscuit napped in the laundry basket.",
                "Pebble chased a moth for an hour.",
                "Noodle learned to open the cupboard.",
                "Tofu sat on the keyboard during a call.",
                "Whiskers brought in a leaf, proudly."
            ]
            Text {
                required property string modelData
                text: modelData
                color: Purrimer.fgColorDefault
                font: Purrimer.textBodyMedium
            }
        }
    }
}
