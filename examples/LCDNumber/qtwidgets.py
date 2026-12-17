from purrimer_qt.components import LCDNumber
from purrimer_qt.enums import LCDNumberMode
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(16)
    layout.addWidget(LCDNumber(1234, digit_count=4))
    layout.addWidget(LCDNumber(255, digit_count=4, mode=LCDNumberMode.HEX))
    layout.addStretch()
    return row
