from purrimer_qt.components import ScrollArea
from PySide6.QtWidgets import QLabel, QVBoxLayout, QWidget

LOG = [
    "Mochi knocked a mug off the desk.",
    "Biscuit napped in the laundry basket.",
    "Pebble chased a moth for an hour.",
    "Noodle learned to open the cupboard.",
    "Tofu sat on the keyboard during a call.",
    "Whiskers brought in a leaf, proudly.",
]


def example() -> QWidget:
    area = ScrollArea("Cat log")
    area.setFixedSize(308, 168)
    body = QWidget()
    layout = QVBoxLayout(body)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(8)
    for line in LOG:
        layout.addWidget(QLabel(line))
    area.set_content(body)
    return area
