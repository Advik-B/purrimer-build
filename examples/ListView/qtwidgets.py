from purrimer_qt.components import ListView
from PySide6.QtWidgets import QWidget


def example() -> QWidget:
    view = ListView("Files")
    view.setFixedSize(308, 168)
    view.add_item("README.md", "file", trailing="4 KB")
    view.add_item("src", "file-directory", description="12 files")
    view.add_item("tokens.json", "file-code", trailing="18 KB")
    view.add_item("LICENSE", "law", trailing="1 KB", muted=True)
    view.setCurrentRow(0)
    return view
