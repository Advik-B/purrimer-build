from purrimer_qt.components import KeySequenceEdit
from PySide6.QtWidgets import QVBoxLayout, QWidget


def example() -> QWidget:
    column = QWidget()
    layout = QVBoxLayout(column)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(12)
    layout.addWidget(KeySequenceEdit("Command palette", "Ctrl+Shift+P"))
    layout.addWidget(KeySequenceEdit("Save all", "Ctrl+K, Ctrl+S", caption="Press up to four keys in a row."))
    sidebar = KeySequenceEdit("Toggle sidebar")
    sidebar.key_sequence_changed.connect(print)
    layout.addWidget(sidebar)
    layout.addStretch()
    return column
