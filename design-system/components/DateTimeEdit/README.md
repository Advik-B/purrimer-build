# DateTimeEdit

A sectioned date and time field: Qt's QDateTimeEdit, with `mode="date"` for QDateEdit and `mode="time"` for QTimeEdit.

**Qt mapping.** `dateTime` → `value` (a `Date`), `minimumDateTime`/`maximumDateTime` → `min`/`max`, `calendarPopup` (on by default for dates), `wrapping`, `dateTimeChanged` → `onChange(Date)`. The display format is `format`: `ymd` (2026-10-29), `dmy` (29.10.2026) or `mdy` (10/29/2026); `seconds` adds a seconds section.

**The consumer provides** `label`, `value`/`onChange` or `defaultValue`. Optional: `mode`, `format`, `min`, `max`, `firstDayOfWeek`, `locale`, `size`, `disabled`, `readOnly`.

**Use**
- Each section (day, month, year, hours, minutes) is its own spinbutton. Left and Right move between sections, Up and Down step the focused one, typing digits fills it and moves on when it is complete.
- The focused section fills with `bgColor-accent-emphasis`. Separators are `fgColor-muted`.
- The calendar button opens a CalendarWidget in an overlay (also Alt+Down). Picking a day keeps the time.

**Don't** use free text for dates people type in many formats, or a DateTimeEdit for durations (SpinBox with a suffix).

## On a phone

Inside a touch scope the field is a 44px button showing the value in `format`, with a calendar or clock icon. Tapping it opens a BottomSheet of WheelPicker columns: day, month and year in the order `format` gives, then hours and minutes (and seconds with `seconds`). The sheet's description shows the value as it will be.

- Each wheel ticks at each row and harder at its first and last; the day wheel shortens for short months and the day clamps to fit.
- `minuteStep` sets the minute wheel's step (5 for appointments). `min` and `max` bound the years and clamp the result.
- Done commits; the scrim, a drag down or Escape leaves the value as it was. Each wheel is a `spinbutton` for keyboards and screen readers.
