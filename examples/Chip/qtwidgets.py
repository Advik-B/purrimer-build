from purrimer_qt.components import Chip
from purrimer_qt.enums import ChipTone
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(8)
    layout.addWidget(Chip("Design", icon="tag"))
    layout.addWidget(Chip("Shipped", ChipTone.SUCCESS))
    archive = Chip("Archive", ChipTone.NEUTRAL, removable=True)
    archive.removed.connect(archive.deleteLater)
    layout.addWidget(archive)
    layout.addWidget(Chip("Docs", ChipTone.INFO))
    layout.addStretch()
    return row
