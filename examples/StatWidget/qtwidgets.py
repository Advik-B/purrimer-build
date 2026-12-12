from purrimer_qt.components import StatWidget
from purrimer_qt.components.stat_widget import StatDelta
from PySide6.QtWidgets import QGridLayout, QWidget


def example() -> QWidget:
    home = QWidget()
    grid = QGridLayout(home)
    grid.setContentsMargins(0, 0, 0, 0)
    grid.setHorizontalSpacing(22)
    grid.setVerticalSpacing(16)
    reviews = StatWidget(
        "3",
        label="Waiting on you",
        caption="Oldest: 2 hours",
        title="Reviews",
        icon="git-pull-request",
        interactive=True,
    )
    reviews.clicked.connect(lambda: print("open reviews"))
    grid.addWidget(reviews, 0, 0)
    grid.addWidget(
        StatWidget(
            "4.5",
            label="Today",
            unit="h",
            delta=StatDelta("40 min", "up"),
            tone="accent",
            title="Focus",
            icon="clock",
            interactive=True,
        ),
        0,
        1,
    )
    grid.addWidget(
        StatWidget(
            "48",
            label="Median this week",
            unit="s",
            delta=StatDelta("12%", "down", "success"),
            sparkline=[72, 68, 70, 61, 58, 55, 52, 50, 49, 48],
            size="medium",
            title="Build time",
            icon="terminal",
            interactive=True,
        ),
        1,
        0,
        1,
        2,
    )
    grid.setRowStretch(2, 1)
    grid.setColumnStretch(2, 1)
    return home
