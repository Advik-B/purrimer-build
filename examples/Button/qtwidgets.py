from purrimer_qt.components import Button
from purrimer_qt.enums import ButtonSize, ButtonVariant
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QHBoxLayout, QVBoxLayout, QWidget


def example() -> QWidget:
    column = QWidget()
    layout = QVBoxLayout(column)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(12)

    variants = QHBoxLayout()
    variants.setSpacing(8)
    save = Button("Save", ButtonVariant.PRIMARY, leading_icon="check")
    save.clicked.connect(lambda: print("saved"))
    variants.addWidget(save)
    variants.addWidget(Button("Cancel"))
    variants.addWidget(Button("Delete", ButtonVariant.DANGER))
    disabled = Button("Disabled")
    disabled.setEnabled(False)
    variants.addWidget(disabled)
    variants.addStretch()
    layout.addLayout(variants)

    sizes = QHBoxLayout()
    sizes.setSpacing(8)
    sizes.setAlignment(Qt.AlignmentFlag.AlignVCenter)
    sizes.addWidget(Button("Small", size=ButtonSize.SMALL))
    sizes.addWidget(Button("Medium"))
    sizes.addWidget(Button("Large", size=ButtonSize.LARGE))
    sizes.addStretch()
    layout.addLayout(sizes)
    return column
