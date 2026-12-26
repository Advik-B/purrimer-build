# StackedWidget

Shows one of several pages at a time: Qt's QStackedWidget.

**Qt mapping.** `addWidget` → children, `currentIndex`.

**Use** with a control that picks the page (SegmentedControl, a ListView, a Wizard). Page changes go through Swap, so they follow the motion kind; `animated: false` switches instantly.

**Don't** use it for tabbed panels people should see as tabs (Tabs or TabBar).
