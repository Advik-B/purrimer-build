"""Docs that ship with a build: the design system's guidelines and this repository's component pages.

`design-system/` mirrors the Purrimer design system on claude.ai (scripts/sync_design_system.py fills it) and
`docs/components/` holds the generated pages with props and examples. A build copies the whole mirror to
`design-system/` and writes `docs/<target>/` for each target, which `purrimer package` puts in that target's package.
"""

from __future__ import annotations

import shutil
from pathlib import Path

REPOSITORY = "https://github.com/Advik-B/purrimer-build"
SCREENSHOTS = "https://raw.githubusercontent.com/Advik-B/purrimer-build/master/docs/screenshots/"

# Headings of the example sections in docs/components/*.md. scripts/showcase.py writes them.
EXAMPLE_TITLES = {
    "css": "CSS",
    "classless": "CSS, classless",
    "svelte": "Svelte",
    "solid": "Solid",
    "qtwidgets": "Qt Widgets (PySide6)",
    "qtquick": "Qt Quick",
    "avalonia": "Avalonia",
    "slint": "Slint",
}


def page_for(text: str, target: str) -> str:
    """A component page with only this target's examples, and links that work outside the repository."""
    titles = {EXAMPLE_TITLES[target]}
    if target == "css":
        titles.add(EXAMPLE_TITLES["classless"])
    lines, keep, fenced = [], True, False
    for line in text.splitlines():
        # An example can hold a line that looks like a heading.
        if line.startswith("```"):
            fenced = not fenced
        elif not fenced and line.startswith("### "):
            keep = line[4:] in titles
        if keep:
            lines.append(line)
    page = "\n".join(lines).rstrip() + "\n"
    return (
        page.replace('src="../screenshots/', f'src="{SCREENSHOTS}')
        .replace("](../../design-system/", "](../design-system/")
        .replace("](../../README.md)", f"]({REPOSITORY}#readme)")
    )


def write_docs(out: Path, targets: tuple[str, ...], pages: Path, design_system: Path) -> int:
    """Copy the docs into a build folder and return the number of files. A folder that is missing is skipped."""
    count = 0
    if design_system.is_dir():
        shutil.copytree(design_system, out / "design-system", dirs_exist_ok=True)
        count += sum(p.is_file() for p in (out / "design-system").rglob("*"))
    for target in targets:
        root = out / "docs" / target
        for page in sorted(pages.glob("*.md")):
            dest = root / "components" / page.name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(page_for(page.read_text(encoding="utf-8"), target), encoding="utf-8")
            count += 1
        # Packages get the guidelines only; the web bundle, previews and fonts are in the design-system archive.
        for guide in sorted(design_system.rglob("*.md")):
            dest = root / "design-system" / guide.relative_to(design_system)
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(guide, dest)
            count += 1
    return count
