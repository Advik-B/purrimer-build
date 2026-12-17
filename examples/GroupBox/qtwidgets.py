from purrimer_qt.components import Checkbox, GroupBox
from PySide6.QtWidgets import QVBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QVBoxLayout(page)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(16)
    notifications = GroupBox("Notifications", checkable=True)
    notifications.body.addWidget(Checkbox("Replies", checked=True))
    notifications.body.addWidget(Checkbox("Weekly digest"))
    layout.addWidget(notifications)
    privacy = GroupBox("Privacy", flat=True)
    privacy.body.addWidget(Checkbox("Show my email"))
    layout.addWidget(privacy)
    layout.addStretch()
    return page
