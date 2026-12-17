from purrimer_qt.components import ToolBox
from PySide6.QtWidgets import QLabel, QVBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QVBoxLayout(page)
    layout.setContentsMargins(0, 0, 0, 0)
    box = ToolBox()
    box.add_item("Layers", QLabel("Background, Cat, Shadow"), "stack", 3)
    box.add_item("Assets", QLabel("12 images, 4 icons"), "image")
    box.add_item("History", QLabel("Last saved 2 minutes ago"), "history")
    layout.addWidget(box)
    layout.addStretch()
    return page
