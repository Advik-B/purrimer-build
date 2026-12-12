from purrimer_qt.components import Widget
from purrimer_qt.theme import theme
from PySide6.QtWidgets import QGridLayout, QLabel, QWidget


def widget(title: str, icon: str, headline: str, detail: str, **options) -> Widget:
    w = Widget(title=title, icon=icon, interactive=True, **options)
    w.clicked.connect(lambda: print("open", title))
    w.body.addStretch()
    head = QLabel(headline)
    head.setWordWrap(True)
    head.setStyleSheet(theme.text_css("text-title-small"))
    w.body.addWidget(head)
    more = QLabel(detail)
    more.setWordWrap(True)
    more.setProperty("role", "muted")
    w.body.addWidget(more)
    return w


def example() -> QWidget:
    home = QWidget()
    grid = QGridLayout(home)
    grid.setContentsMargins(0, 0, 0, 0)
    grid.setHorizontalSpacing(22)
    grid.setVerticalSpacing(16)
    grid.addWidget(widget("Next up", "calendar", "Design review", "14:30 · Room 2"), 0, 0)
    grid.addWidget(widget("Streak", "star", "Nine days", "Keep it going tonight.", tone="tinted"), 0, 1)
    medium = widget(
        "Purrimer",
        "repo",
        "3 reviews wait on you",
        "The oldest has waited two hours.",
        size="medium",
        header_trailing="Updated 9:41",
    )
    grid.addWidget(medium, 1, 0, 1, 2)
    grid.setRowStretch(2, 1)
    grid.setColumnStretch(2, 1)
    return home
