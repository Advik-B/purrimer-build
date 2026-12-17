from purrimer_qt.components import ScrollBar
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QHBoxLayout, QVBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QHBoxLayout(page)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(24)
    layout.addWidget(ScrollBar(value=30, label="Canvas, vertical"), 0, Qt.AlignmentFlag.AlignTop)
    column = QVBoxLayout()
    column.setSpacing(16)
    column.addWidget(ScrollBar("horizontal", 50, maximum=100, page_step=50, length=240, label="Timeline"))
    column.addWidget(ScrollBar("horizontal", length=240, arrows=False, label="Zoom"))
    column.addStretch()
    layout.addLayout(column)
    layout.addStretch()
    return page
