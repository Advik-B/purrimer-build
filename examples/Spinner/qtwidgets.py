from purrimer_qt.components import Spinner
from purrimer_qt.enums import MotionKind, SpinnerSize
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(24)
    layout.addWidget(Spinner(SpinnerSize.SMALL), alignment=Qt.AlignmentFlag.AlignVCenter)
    layout.addWidget(Spinner(), alignment=Qt.AlignmentFlag.AlignVCenter)
    layout.addWidget(Spinner(SpinnerSize.LARGE, label="Loading the report"), alignment=Qt.AlignmentFlag.AlignVCenter)
    layout.addWidget(Spinner(kind=MotionKind.PLAYFUL), alignment=Qt.AlignmentFlag.AlignVCenter)
    layout.addStretch()
    return row
