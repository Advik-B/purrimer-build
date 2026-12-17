from purrimer_qt.components import Splitter
from PySide6.QtWidgets import QFrame, QLabel, QVBoxLayout, QWidget


def _pane(text: str) -> QLabel:
    label = QLabel(text)
    label.setContentsMargins(12, 12, 12, 12)
    label.setAlignment(label.alignment().AlignTop | label.alignment().AlignLeft)
    return label


def example() -> QWidget:
    page = QFrame()
    page.setFrameShape(QFrame.Shape.StyledPanel)
    page.setFixedSize(440, 168)
    layout = QVBoxLayout(page)
    layout.setContentsMargins(1, 1, 1, 1)
    outer = Splitter()
    outer.addWidget(_pane("Files"))
    inner = Splitter("vertical")
    inner.addWidget(_pane("Editor"))
    inner.addWidget(_pane("Terminal"))
    outer.addWidget(inner)
    layout.addWidget(outer)
    outer.setSizes([130, 300])
    inner.setSizes([96, 64])
    return page
