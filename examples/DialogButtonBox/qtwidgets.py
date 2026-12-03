from purrimer_qt.components import DialogButtonBox
from PySide6.QtWidgets import QVBoxLayout, QWidget


def example() -> QWidget:
    column = QWidget()
    layout = QVBoxLayout(column)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(16)
    ok = DialogButtonBox(["ok", "cancel"])
    ok.accepted.connect(lambda name: print("accepted"))
    layout.addWidget(ok)
    layout.addWidget(DialogButtonBox(["ok", "apply", "reset", "help"]))
    save = DialogButtonBox(["save", "discard", "cancel"])
    save.clicked.connect(lambda name, role: print(name, role))
    layout.addWidget(save)
    # In a touch scope the same buttons stack full width, the accepting one last.
    touch = QWidget()
    touch.setProperty("pmTouchScope", True)
    touch_layout = QVBoxLayout(touch)
    touch_layout.setContentsMargins(0, 0, 0, 0)
    touch_layout.addWidget(DialogButtonBox(["save", "discard", "cancel"]))
    layout.addWidget(touch)
    layout.addStretch()
    return column
