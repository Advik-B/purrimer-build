# Third-party material

purrimer-build ships and generates files that include work by others.

| Material | Where | Licence |
| --- | --- | --- |
| Octicons 19.15.0, GitHub Inc. | `src/purrimer_build/data/octicons.json`, `design-system/components/bundle.js`, every generated icon file | MIT, see `src/purrimer_build/data/OCTICONS_LICENSE` |
| Mona Sans and Mona Sans Mono, GitHub Inc. | `tokens/fonts`, `design-system/`, generated `fonts/` folders | SIL Open Font License 1.1 |
| Quicksand, Andrew Paglinawan | `tokens/fonts`, `design-system/`, generated `fonts/` folders | SIL Open Font License 1.1 |
| Playwrite GB S, TypeTogether | `tokens/fonts`, `design-system/`, generated `fonts/` folders | SIL Open Font License 1.1 |
| JetBrains Mono, JetBrains | `tokens/fonts`, `design-system/`, generated `fonts/` folders | SIL Open Font License 1.1 |

The native targets use static TTF instances that `purrimer build` cuts from the variable fonts. Mona Sans reserves
the font name "Mona" and Quicksand reserves "Quicksand", and the OFL does not let a modified font keep a reserved name.
So those instances are renamed: Mona Sans becomes Purrimer Sans, Mona Sans Mono becomes Purrimer Sans Mono and
Quicksand becomes Purrimer Rounded. They keep the authors' copyright notices. The web targets ship the authors'
variable fonts unchanged, under their own names. Ship each family's `OFL.txt` with the fonts.
