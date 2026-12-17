from purrimer_qt.components import TabBar
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QLabel, QVBoxLayout, QWidget


def _page(text: str) -> QLabel:
    label = QLabel(text)
    label.setAlignment(Qt.AlignmentFlag.AlignLeft | Qt.AlignmentFlag.AlignTop)
    return label


def example() -> QWidget:
    page = QWidget()
    layout = QVBoxLayout(page)
    layout.setContentsMargins(0, 0, 0, 0)
    tabs = TabBar("Open files", tabs_closable=True, add_button=True)
    tabs.add_tab("README.md", "file", _page("Install the package, then import the theme once."))
    tabs.add_tab("theme.ts", "file-code", _page("export const theme = createTheme();"))
    tabs.add_tab("Notes", "note", _page("Ship the dark palette next week."))
    tabs.set_modified(0, True)
    tabs.setFixedHeight(128)
    layout.addWidget(tabs)
    return page
