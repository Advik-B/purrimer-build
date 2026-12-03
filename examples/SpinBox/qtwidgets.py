from purrimer_qt.components import SpinBox
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QHBoxLayout, QVBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(16)
    column = QVBoxLayout()
    column.setSpacing(12)
    column.addWidget(SpinBox("Copies", 3, 1, 20))
    column.addWidget(SpinBox("Line height", 1.5, 1, 3, 0.1, decimals=1, suffix=" em"))
    column.addWidget(
        SpinBox("Auto-save", 0, 0, 60, 5, suffix=" min", special_value_text="Never", caption="How often drafts save.")
    )
    column.addStretch()
    left = QWidget()
    left.setFixedWidth(140)
    left.setLayout(column)
    column.setContentsMargins(0, 0, 0, 0)
    layout.addWidget(left, alignment=Qt.AlignmentFlag.AlignTop)
    # In a touch scope it is a stepper.
    touch = QWidget()
    touch.setProperty("pmTouchScope", True)
    touch_layout = QVBoxLayout(touch)
    touch_layout.setContentsMargins(0, 0, 0, 0)
    guests = SpinBox("Guests", 2, 1, 12)
    guests.value_changed.connect(print)
    touch_layout.addWidget(guests)
    layout.addWidget(touch, alignment=Qt.AlignmentFlag.AlignTop)
    layout.addStretch()
    return row
