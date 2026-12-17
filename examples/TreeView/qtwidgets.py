from purrimer_qt.components import TreeView
from PySide6.QtWidgets import QWidget


def example() -> QWidget:
    tree = TreeView("Project", columns=["Name", ("Size", 72, "right")])
    tree.setFixedSize(328, 188)
    src = tree.add_node("src", "file-directory", "file-directory-open-fill", expanded=True)
    components = tree.add_node("components", "file-directory", parent=src)
    tree.add_node("Button.py", "file-code", parent=components)
    index = tree.add_node("index.py", "file-code", columns=["2 KB"], parent=src)
    tree.add_node("theme.py", "file-code", columns=["6 KB"], parent=src)
    tree.add_node("README.md", "file", columns=["4 KB"])
    tree.setCurrentItem(index)
    return tree
