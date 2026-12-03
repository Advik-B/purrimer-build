from purrimer_qt.components import ToolButton
from purrimer_qt.components.action_list import ActionItem
from PySide6.QtWidgets import QHBoxLayout, QVBoxLayout, QWidget


def example() -> QWidget:
    column = QWidget()
    layout = QVBoxLayout(column)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(12)

    big = QHBoxLayout()
    big.setSpacing(4)
    save = ToolButton("Save", "download", "textUnderIcon")
    save.clicked.connect(lambda: print("saved"))
    big.addWidget(save)
    share = [ActionItem("Copy link"), ActionItem("Email"), ActionItem("Export as PDF")]
    big.addWidget(ToolButton("Share", "upload", "textUnderIcon", menu=share, popup_mode="delayed"))
    image = ToolButton("Image", "image", "textUnderIcon")
    image.setEnabled(False)
    big.addWidget(image)
    big.addStretch()
    layout.addLayout(big)

    small = QHBoxLayout()
    small.setSpacing(4)
    small.addWidget(ToolButton("Bold", "bold", checkable=True, checked=True))
    small.addWidget(ToolButton("Italic", "italic", checkable=True))
    small.addWidget(ToolButton("Code", "code", checkable=True))
    small.addWidget(ToolButton("Back", arrow="left"))
    small.addWidget(ToolButton("Forward", arrow="right"))
    insert = [ActionItem("Table"), ActionItem("Image"), ActionItem("Link")]
    small.addWidget(ToolButton("Insert", "plus", "textBesideIcon", auto_raise=False, menu=insert, popup_mode="instant"))
    small.addStretch()
    layout.addLayout(small)

    paste_items = [
        ActionItem("Paste", trailing_text="Ctrl+V"),
        ActionItem("Paste as plain text", trailing_text="Ctrl+Shift+V"),
        ActionItem("Paste from history"),
    ]
    paste = ToolButton("Paste", "paste", "textBesideIcon", menu=paste_items, open=True)
    paste.menu_triggered.connect(lambda index: print("picked", paste_items[index].label))
    row = QHBoxLayout()
    row.addWidget(paste)
    row.addStretch()
    layout.addLayout(row)
    layout.addStretch()
    return column
