from purrimer_qt.components import AppBar, Button, KeyboardFooter, MobileScreen, TextField
from purrimer_qt.enums import ButtonVariant
from PySide6.QtWidgets import QWidget


def example() -> QWidget:
    footer = KeyboardFooter()
    footer.add_button(Button("Add task", ButtonVariant.PRIMARY, block=True))
    screen = MobileScreen(app_bar=AppBar("New task", back=True), footer=footer)
    field = TextField("Title", "Water the plants")
    field.setContentsMargins(16, 16, 16, 0)
    screen.body.addWidget(field)
    return screen
