from purrimer_qt.components import StatusBar
from PySide6.QtWidgets import QLabel, QMainWindow, QWidget


def example() -> QWidget:
    window = QMainWindow()
    window.setFixedSize(440, 64)
    window.setCentralWidget(QWidget())
    bar = StatusBar("Saved 2 minutes ago", size_grip=True)
    bar.addWidget(QLabel("3 warnings"))
    bar.addPermanentWidget(QLabel("Ln 12, Col 4"))
    bar.addPermanentWidget(QLabel("UTF-8"))
    window.setStatusBar(bar)
    return window
