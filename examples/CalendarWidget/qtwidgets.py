from purrimer_qt.components import CalendarWidget
from PySide6.QtCore import QDate, Qt
from PySide6.QtWidgets import QHBoxLayout, QWidget


def example() -> QWidget:
    row = QWidget()
    layout = QHBoxLayout(row)
    layout.setContentsMargins(0, 0, 0, 0)
    layout.setSpacing(16)
    today = QDate(2026, 10, 27)
    layout.addWidget(CalendarWidget(QDate(2026, 10, 29), today=today), alignment=Qt.AlignmentFlag.AlignTop)
    limited = CalendarWidget(
        QDate(2026, 11, 12),
        QDate(2026, 11, 4),
        QDate(2026, 11, 24),
        first_day_of_week=0,
        show_week_numbers=True,
        grid_visible=True,
        today=today,
    )
    limited.selection_changed.connect(print)
    layout.addWidget(limited, alignment=Qt.AlignmentFlag.AlignTop)
    layout.addStretch()
    return row
