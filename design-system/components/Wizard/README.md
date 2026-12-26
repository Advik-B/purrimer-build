# Wizard

Walks people through a task in steps: Qt's QWizard in modern style, with a step list.

**Qt mapping.** `addPage` → `pages: [{ title, subtitle, content, isComplete }]`, `currentId` → `currentIndex`/`onCurrentChanged`, `wizardStyle` (`modern`, default, or `classic`, without the step list), `accepted` → `onFinish`, `rejected` → `onCancel`, `HaveHelpButton` → `onHelp`, button texts → `backLabel`, `nextLabel`, `finishLabel`, `cancelLabel`.

**Use**
- A large Dialog whose subtitle counts the steps. The step list is on `bgColor-muted`: done steps show a check on `bgColor-success-muted`, the current step lifts onto `bgColor-default` with a `bgColor-accent-emphasis` number.
- Next (or Finish) is the primary button, last on the right; it stays disabled until the page is complete. Pages change through StackedWidget.

**Don't** use a wizard for fewer than three steps, or hide choices people will want to compare on separate pages.

## On a phone

Inside a touch scope a Wizard is one screen per step, in a full-height sheet that only its buttons close (`inline` draws it in place). The AppBar holds the wizard's title, Back from the second step on, and Help and Cancel as actions. A ProgressBar under it fills step by step. Each step opens with "Step 2 of 3", the step title and subtitle, then its content. Next, or Finish on the last step, is a full-width primary button at the bottom that rides above the keyboard and stays disabled until the page is complete. Steps move like screens: Next pushes the new step in from the trailing edge, Back pulls the previous one back, and under reduced motion they crossfade. Focus moves to each new step's title.
