from purrimer_qt.components import IconButton
from purrimer_qt.enums import IconButtonSize, IconButtonVariant
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(8)
    layout.setAlignment(Qt.AlignmentFlag.AlignVCenter)
    layout.addWidget(IconButton("pencil", "Edit"))
    layout.addWidget(IconButton("plus", "Add", IconButtonVariant.PRIMARY))
    layout.addWidget(IconButton("trash", "Delete", IconButtonVariant.DANGER))
    layout.addWidget(IconButton("kebab-horizontal", "More", IconButtonVariant.INVISIBLE))
    layout.addWidget(IconButton("x", "Close", size=IconButtonSize.SMALL))
    layout.addStretch()
    return row
