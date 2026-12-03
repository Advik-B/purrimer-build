from purrimer_qt.components import LCDNumber
from PySide6.QtWidgets import QVBoxLayout, QWidget


def example() -> QWidget:
    column = QWidget()
    layout = QVBoxLayout(column)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(12)
    layout.addWidget(LCDNumber("12:45", digit_count=4, label="Time"))
    layout.addWidget(LCDNumber(255, digit_count=4, mode="hex", segment_style="outline", label="Register"))
    layout.addWidget(LCDNumber(-42.5, digit_count=5, segment_style="flat", height=32, label="Offset"))
    layout.addStretch()
    return column
