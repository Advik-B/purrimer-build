from purrimer_qt.components import StateLabel
from purrimer_qt.enums import StateLabelSize, StateLabelStatus
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(8)
    layout.addWidget(StateLabel("Open", StateLabelStatus.OPEN))
    layout.addWidget(StateLabel("Closed", StateLabelStatus.CLOSED))
    layout.addWidget(StateLabel("Merged", StateLabelStatus.MERGED))
    layout.addWidget(StateLabel("Draft", StateLabelStatus.DRAFT, size=StateLabelSize.SMALL))
    layout.addStretch()
    return row
