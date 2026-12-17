from purrimer_qt.components import CommandLinkButton
from PySide6.QtWidgets import QVBoxLayout, QWidget


def example() -> QWidget:
    page = QWidget()
    layout = QVBoxLayout(page)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(4)
    layout.addWidget(CommandLinkButton("Import a project", "Bring in files from a folder or a Git repository."))
    layout.addWidget(CommandLinkButton("Start from scratch", "Create an empty project with the default settings."))
    layout.addStretch()
    return page
