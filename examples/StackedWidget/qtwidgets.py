from purrimer_qt.components import StackedWidget
from PySide6.QtWidgets import QFrame, QLabel, QVBoxLayout, QWidget


def _page(title: str, text: str) -> QFrame:
    page = QFrame()
    page.setFrameShape(QFrame.Shape.StyledPanel)
    layout = QVBoxLayout(page)
    layout.setContentsMargins(16, 12, 16, 12)
    heading = QLabel(title)
    font = heading.font()
    font.setBold(True)
    heading.setFont(font)
    layout.addWidget(heading)
    layout.addWidget(QLabel(text))
    return page


def example() -> QWidget:
    page = QWidget()
    page.setFixedWidth(320)
    layout = QVBoxLayout(page)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(12)
    title = QLabel("Page 2 of 3")
    font = title.font()
    font.setBold(True)
    title.setFont(font)
    layout.addWidget(title)
    stack = StackedWidget(animated=False)
    stack.addWidget(_page("General", "Name and language."))
    stack.addWidget(_page("Appearance", "Theme, density and motion."))
    stack.addWidget(_page("Shortcuts", "Keys for every command."))
    stack.setCurrentIndex(1)
    layout.addWidget(stack)
    layout.addStretch()
    return page
