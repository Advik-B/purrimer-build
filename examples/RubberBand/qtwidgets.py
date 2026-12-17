from purrimer_qt.components import RubberBand
from purrimer_qt.theme import theme
from PySide6.QtCore import QRect, Qt
from PySide6.QtWidgets import QLabel, QWidget

CATS = ["Whiskers", "Mochi", "Biscuit", "Pebble", "Noodle", "Tofu"]


def example() -> QWidget:
    area = RubberBand()
    area.setFixedSize(304, 104)
    tiles = []
    for i, cat in enumerate(CATS):
        tile = QLabel(cat, area)
        tile.setAlignment(Qt.AlignmentFlag.AlignCenter)
        tile.setGeometry((i % 3) * 104, (i // 3) * 56, 96, 48)
        tile.setProperty("rubberKey", cat.lower())
        tiles.append(tile)

    def pick(keys: list[str]) -> None:
        for tile in tiles:
            token = "bgColor-accent-muted" if tile.property("rubberKey") in keys else "bgColor-muted"
            tile.setStyleSheet("background: %s; border-radius: 6px;" % theme.color(token).name())

    band = QRect(56, 24, 120, 56)
    area.set_geometry(band)
    pick(area.keys_in(band))
    area.selectionEnded.connect(lambda _rect, keys: pick(keys))
    return area
