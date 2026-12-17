from purrimer_qt.components import ToolButton
from purrimer_qt.enums import ToolButtonStyle
from PySide6.QtWidgets import QHBoxLayout, QMenu, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QHBoxLayout(page)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(4)
    menu = QMenu(page)
    menu.addAction("Paste")
    menu.addAction("Paste as plain text")
    redo = ToolButton("Redo", "redo")
    redo.setEnabled(False)
    for button in (
        ToolButton("Bold", "bold", checkable=True, checked=True),
        ToolButton("Italic", "italic", checkable=True),
        ToolButton("Link", "link"),
        ToolButton("Paste", "paste", ToolButtonStyle.TEXT_BESIDE_ICON, menu=menu),
        ToolButton("Copy", "copy", ToolButtonStyle.TEXT_UNDER_ICON),
        ToolButton("Undo", "undo", auto_raise=False),
        redo,
    ):
        layout.addWidget(button)
    layout.addStretch()
    return page
