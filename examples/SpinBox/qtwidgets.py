from purrimer_qt.components import SpinBox
from PySide6.QtWidgets import QVBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QVBoxLayout(page)
    layout.setContentsMargins(0, 0, 120, 0)
    layout.setSpacing(16)
    layout.addWidget(SpinBox("Copies", 3, 1, 20))
    layout.addWidget(SpinBox("Snooze", 15, 0, 60, step=5, suffix=" min", special_value_text="Never"))
    layout.addStretch()
    return page
