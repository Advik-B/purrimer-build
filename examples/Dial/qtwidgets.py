from purrimer_qt.components import Dial
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(32)
    layout.addWidget(Dial("Volume", 62, maximum=100, notches_visible=True), alignment=Qt.AlignmentFlag.AlignTop)
    hue = Dial("Hue", 210, maximum=359, wrapping=True)
    hue.value_changed.connect(print)
    layout.addWidget(hue, alignment=Qt.AlignmentFlag.AlignTop)
    gain = Dial("Gain", 40, size=48)
    gain.setEnabled(False)
    layout.addWidget(gain, alignment=Qt.AlignmentFlag.AlignTop)
    layout.addStretch()
    return row
