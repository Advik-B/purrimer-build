from purrimer_qt.components import Dial
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(8, 8, 8, 8)
    layout.setSpacing(24)
    layout.addWidget(Dial(40, 0, 100, notches_visible=True))
    layout.addWidget(Dial(70, 0, 100, size=80))
    layout.addStretch()
    return row
