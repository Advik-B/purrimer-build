# Icon

Inline Octicons at 16px, Primer's own icon set, filled with `currentColor`.

**The consumer provides** `name` (one of the bundled names below) and, when the icon stands alone and carries meaning, an `aria-label`. Decorative icons are hidden from assistive tech automatically.

**Names.** Every 16px Octicon from `@primer/octicons@19.15.0` is bundled, all 329 of them (`bug`, `flame`, `rocket` and the rest), so any name on primer.style/octicons works. `Icon.names` lists them. An unknown name renders nothing and logs one console warning.

**Use** 16px inline and in controls, 24px for standalone and empty states. Colour comes from context: `fgColor-muted` in neutral rows, `fgColor-accent` when selected, a role colour inside status.

**Don't** recolour an icon for emphasis, mix in another icon family, or use emoji as icons.
