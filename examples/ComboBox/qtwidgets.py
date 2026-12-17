from purrimer_qt.components import ComboBox
from PySide6.QtWidgets import QWidget


def example() -> QWidget:
    return ComboBox("Language", ["Go", "Python", "Rust", "TypeScript", "Zig"], "Python")
