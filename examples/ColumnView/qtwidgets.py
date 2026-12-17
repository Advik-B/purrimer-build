from purrimer_qt.components import ColumnView
from PySide6.QtWidgets import QWidget


def example() -> QWidget:
    view = ColumnView("Project", column_width=160)
    view.setFixedSize(648, 168)
    src = view.add_node("src", "file-directory")
    components = view.add_node("components", "file-directory", src)
    button = view.add_node("button.py", "file-code", components, columns=["Qt widget", "4 KB"])
    view.add_node("dial.py", "file-code", components)
    view.add_node("__init__.py", "file-code", src)
    docs = view.add_node("docs", "file-directory")
    view.add_node("guide.md", "file", docs)
    view.add_node("README.md", "file")
    view.set_path([src, components, button])
    return view
