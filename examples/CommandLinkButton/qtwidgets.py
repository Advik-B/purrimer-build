from purrimer_qt.components import CommandLinkButton
from PySide6.QtWidgets import QVBoxLayout, QWidget


def example() -> QWidget:
    column = QWidget()
    layout = QVBoxLayout(column)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(4)
    create = CommandLinkButton("Create a new project", "Start from an empty folder with the default settings.")
    create.clicked.connect(lambda: print("new"))
    layout.addWidget(create)
    layout.addWidget(CommandLinkButton("Open an existing project", "Pick a folder that already has a project file."))
    restore = CommandLinkButton("Restore from backup", "No backups were found on this computer.")
    restore.setEnabled(False)
    layout.addWidget(restore)
    layout.addStretch()
    return column
