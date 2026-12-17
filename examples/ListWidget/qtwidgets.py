from purrimer_qt.components import ListWidget
from purrimer_qt.components.list_widget import ListWidgetItem
from purrimer_qt.enums import ListWidgetSize
from PySide6.QtWidgets import QGridLayout, QWidget


def example() -> QWidget:
    home = QWidget()
    grid = QGridLayout(home)
    grid.setContentsMargins(0, 0, 0, 0)
    grid.setHorizontalSpacing(22)
    grid.setVerticalSpacing(16)
    today = ListWidget(
        [
            ListWidgetItem("Review squircle tabs", "10:00", "git-pull-request"),
            ListWidgetItem("Pair with Mia", "14:30", "people"),
            ListWidgetItem("Ship Mocha widgets", "17:00", "package"),
            ListWidgetItem("Write release note", "18:00", "pencil"),
            ListWidgetItem("Water the plants", "19:00", "sun"),
        ],
        title="Today",
        icon="checklist",
        interactive=True,
    )
    today.clicked.connect(lambda: print("open today"))
    grid.addWidget(today, 0, 0, 1, 2)
    errands = [ListWidgetItem("Cat food", done=True), ListWidgetItem("Train pass"), ListWidgetItem("Post office")]
    grid.addWidget(
        ListWidget(errands, size=ListWidgetSize.SMALL, title="Errands", icon="list-unordered", interactive=True), 1, 0
    )
    inbox = ListWidget(
        [], empty_text="All caught up.", size=ListWidgetSize.SMALL, title="Inbox", icon="bell", interactive=True
    )
    grid.addWidget(inbox, 1, 1)
    grid.setRowStretch(2, 1)
    grid.setColumnStretch(2, 1)
    return home
