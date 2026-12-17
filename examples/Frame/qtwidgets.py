from purrimer_qt.components import Frame
from PySide6.QtWidgets import QLabel, QVBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QVBoxLayout(page)
    layout.setContentsMargins(4, 4, 4, 4)
    layout.setSpacing(12)
    raised = Frame(shadow="raised")
    raised.body.addWidget(QLabel("Raised panel"))
    layout.addWidget(raised)
    layout.addWidget(Frame("hLine"))
    sunken = Frame("panel", "sunken")
    sunken.body.addWidget(QLabel("Sunken well"))
    layout.addWidget(sunken)
    layout.addStretch()
    return page
