import QtQuick
import Purrimer

Row {
    spacing: 16
    CalendarWidget { value: "2026-10-29"; today: "2026-10-27" }
    CalendarWidget {
        value: "2026-11-12"
        today: "2026-10-27"
        min: "2026-11-04"
        max: "2026-11-24"
        firstDayOfWeek: 0
        showWeekNumbers: true
        gridVisible: true
        onSelectionChanged: (day) => console.log(day)
    }
}
