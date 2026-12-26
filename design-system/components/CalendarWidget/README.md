# CalendarWidget

A month grid for picking a day: Qt's QCalendarWidget.

**Qt mapping.** `selectedDate` (and `defaultSelectedDate`), `minimumDate`/`maximumDate` → `min`/`max`, `firstDayOfWeek` (0 Sunday to 6 Saturday; default 1, Monday), `verticalHeaderFormat ISOWeekNumbers` → `showWeekNumbers`, `gridVisible`, `navigationBarVisible`, `selectionChanged` → `onChange(Date)`, `activated` → `onActivated`.

**The consumer provides** `selectedDate`/`onChange` or `defaultSelectedDate`. Optional: `locale` (month and weekday names come from `Intl`).

**Use**
- Sits on `bgColor-default` with a hairline, `borderRadius-large` and `shadow-resting-small`. Days are 32px squares at `borderRadius-medium`; the selected day fills with `bgColor-accent-emphasis`, today has a `borderColor-accent-emphasis` ring, other months are `fgColor-muted`.
- Arrow keys move by day and week, Page Up and Down by month (with Shift, by year), Home and End to the week's ends, Enter selects.

**Don't** use it for birth dates or anything far from today (DateTimeEdit with typing).
