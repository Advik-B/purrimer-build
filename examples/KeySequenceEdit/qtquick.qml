import QtQuick
import Purrimer

Column {
    spacing: 12
    KeySequenceEdit { width: 328; label: "Command palette"; value: "Ctrl+Shift+P" }
    KeySequenceEdit { width: 328; label: "Save all"; value: "Ctrl+K, Ctrl+S"; caption: "Press up to four keys in a row." }
    KeySequenceEdit { width: 328; label: "Toggle sidebar"; onKeySequenceChanged: (v) => console.log(v) }
}
