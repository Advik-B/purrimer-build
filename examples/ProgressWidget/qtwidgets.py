from purrimer_qt.components import ProgressWidget
from purrimer_qt.enums import ProgressWidgetDisplay
from PySide6.QtWidgets import QGridLayout, QWidget


def example() -> QWidget:
    home = QWidget()
    grid = QGridLayout(home)
    grid.setContentsMargins(0, 0, 0, 0)
    grid.setHorizontalSpacing(22)
    grid.setVerticalSpacing(16)
    backup = ProgressWidget(64, label="Photos", title="Backup", icon="database", interactive=True)
    backup.clicked.connect(lambda: print("open backup"))
    grid.addWidget(backup, 0, 0)
    grid.addWidget(
        ProgressWidget(
            182,
            240,
            label="58 pages left",
            value_text="76%",
            tone="accent",
            title="Reading",
            icon="repo",
            interactive=True,
        ),
        0,
        1,
    )
    grid.addWidget(
        ProgressWidget(
            7,
            9,
            label="Tasks done",
            caption="Two reviews left before Friday.",
            value_text="7/9",
            size="medium",
            title="Release 2.4",
            icon="package",
            interactive=True,
        ),
        1,
        0,
        1,
        2,
    )
    grid.addWidget(
        ProgressWidget(
            38,
            50,
            label="of 50 GB used",
            caption="Photos take the most space.",
            value_text="38 GB",
            display=ProgressWidgetDisplay.BAR,
            size="medium",
            title="Storage",
            icon="database",
            interactive=True,
        ),
        2,
        0,
        1,
        2,
    )
    grid.setRowStretch(3, 1)
    grid.setColumnStretch(2, 1)
    return home
