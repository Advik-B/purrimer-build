from purrimer_qt.components import Frame
from purrimer_qt.enums import FrameShadow, FrameShape
from PySide6.QtWidgets import QLabel, QVBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QVBoxLayout(page)
    layout.setContentsMargins(4, 4, 4, 4)
    layout.setSpacing(12)
    raised = Frame(shadow=FrameShadow.RAISED)
    raised.body.addWidget(QLabel("Raised panel"))
    layout.addWidget(raised)
    layout.addWidget(Frame(FrameShape.H_LINE))
    sunken = Frame(FrameShape.PANEL, FrameShadow.SUNKEN)
    sunken.body.addWidget(QLabel("Sunken well"))
    layout.addWidget(sunken)
    layout.addStretch()
    return page
