from purrimer_qt.components import ToolBar
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QHBoxLayout(page)
    layout.setContentsMargins(4, 4, 4, 4)
    bar = ToolBar("Formatting", movable=True, floating=True)
    bar.add_button("Undo", "undo")
    bar.add_button("Redo", "redo")
    bar.addSeparator()
    bar.add_button("Bold", "bold", checkable=True, checked=True)
    bar.add_button("Italic", "italic", checkable=True)
    bar.add_button("Code", "code")
    bar.add_button("Link", "link")
    bar.addSeparator()
    bar.add_button("Comment", "comment", "textBesideIcon")
    layout.addWidget(bar)
    layout.addStretch()
    return page
