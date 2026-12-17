from purrimer_qt.components import ActionsWidget
from purrimer_qt.components.actions_widget import WidgetAction
from purrimer_qt.enums import ActionsWidgetSize
from PySide6.QtWidgets import QGridLayout, QWidget

ACTIONS = [
    WidgetAction("plus", "New note"),
    WidgetAction("search", "Search"),
    WidgetAction("image", "Photo"),
    WidgetAction("bell", "Reminder"),
]


def example() -> QWidget:
    home = QWidget()
    grid = QGridLayout(home)
    grid.setContentsMargins(0, 0, 0, 0)
    grid.setHorizontalSpacing(22)
    grid.setVerticalSpacing(16)
    shortcuts = ActionsWidget(ACTIONS, accessible_name="Notes shortcuts")
    shortcuts.triggered.connect(lambda index: print("run", ACTIONS[index].label))
    grid.addWidget(shortcuts, 0, 0)
    grid.addWidget(
        ActionsWidget(ACTIONS, size=ActionsWidgetSize.MEDIUM, tone="tinted", title="Notes", icon="pencil"), 1, 0, 1, 2
    )
    grid.setRowStretch(2, 1)
    grid.setColumnStretch(2, 1)
    return home
