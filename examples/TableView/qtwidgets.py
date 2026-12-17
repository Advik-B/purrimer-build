from purrimer_qt.components import TableView
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QWidget


def example() -> QWidget:
    table = TableView(
        "Components",
        columns=["Name", ("Group", 120), ("Lines", 88, "right")],
        rows=[
            ("Button", "Controls", 214),
            ("ListView", "Item views", 1553),
            ("Splitter", "Containers", 640),
            ("Dial", "Controls", 512),
        ],
        sorting_enabled=True,
    )
    table.setFixedSize(388, 168)
    table.sortItems(2, Qt.SortOrder.DescendingOrder)
    table.selectRow(0)
    return table
