from purrimer_qt.components import UndoView
from PySide6.QtWidgets import QWidget


def example() -> QWidget:
    view = UndoView(["Add button", "Move button", "Rename to Save", "Change colour"], index=3, clean_index=2)
    view.setFixedSize(268, 188)
    return view
