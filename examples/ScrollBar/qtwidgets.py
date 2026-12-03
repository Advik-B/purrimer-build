from purrimer_qt.components import ScrollBar
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QHBoxLayout, QVBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(24)
    canvas = ScrollBar(30, page_step=25, label="Scroll the canvas")
    canvas.value_changed.connect(print)
    layout.addWidget(canvas, alignment=Qt.AlignmentFlag.AlignTop)
    column = QVBoxLayout()
    column.setSpacing(16)
    column.addWidget(ScrollBar(60, page_step=40, orientation="horizontal", length=200, label="Scroll the timeline"))
    column.addWidget(ScrollBar(0, page_step=10, orientation="horizontal", length=200, arrows=False, label="Zoom"))
    preview = ScrollBar(40, orientation="horizontal", length=200, label="Scroll the preview")
    preview.setEnabled(False)
    column.addWidget(preview)
    column.addStretch()
    layout.addLayout(column)
    layout.addStretch()
    return row
