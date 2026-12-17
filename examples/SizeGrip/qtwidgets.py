from purrimer_qt.components import SizeGrip
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QFrame, QLabel, QVBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QVBoxLayout(page)
    layout.setContentsMargins(0, 0, 0, 0)
    panel = QFrame()
    panel.setFrameShape(QFrame.Shape.StyledPanel)
    panel.setFixedSize(240, 96)
    inner = QVBoxLayout(panel)
    inner.setContentsMargins(12, 10, 2, 2)
    inner.addWidget(QLabel("Drag the corner to resize"))
    inner.addStretch()
    inner.addWidget(SizeGrip(panel, "Resize panel"), 0, Qt.AlignmentFlag.AlignRight | Qt.AlignmentFlag.AlignBottom)
    layout.addWidget(panel)
    layout.addStretch()
    return page
