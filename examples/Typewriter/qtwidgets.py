from purrimer_qt.components import Typewriter
from purrimer_qt.enums import TypewriterCaret
from PySide6.QtWidgets import QWidget


def example() -> QWidget:
    return Typewriter("Good morning. Ready when you are.", caret=TypewriterCaret.ALWAYS, text_style="text-body-large")
