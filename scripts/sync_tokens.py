"""Copy a new tokens.json (and fonts) from the Purrimer design system into tokens/ and bump the patch version.

This takes the tokens only. scripts/sync_design_system.py takes everything, docs included.

    uv run scripts/sync_tokens.py SRC_DIR

SRC_DIR holds the design system's files laid out as in its `project/` folder: `tokens.json`, and optionally
`exports/fonts/woff2/*.woff2`. Fonts that are not in tokens/fonts/ already are ignored; the generator only knows
those families.

If nothing changed it prints "unchanged" and exits 0 without touching anything. Otherwise it copies the files,
runs `uv version --bump patch` (pyproject.toml and uv.lock) and prints the new version. Merging the result into
master makes .github/workflows/release.yml publish that version.
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOKENS = ROOT / "tokens"
MIRROR = ROOT / "design-system"


def same(a: Path, b: Path) -> bool:
    return b.exists() and a.read_bytes() == b.read_bytes()


def copy_tokens(src: Path) -> list[Path]:
    """Copy what changed into tokens/ and the design-system/ mirror, and return the files written."""
    copies = [(src / "tokens.json", TOKENS / "tokens.json"), (src / "tokens.json", MIRROR / "tokens.json")]
    for font in sorted((TOKENS / "fonts").glob("*.woff2")):
        new = src / "exports" / "fonts" / "woff2" / font.name
        if new.is_file():
            copies += [(new, font), (new, MIRROR / "fonts" / font.name)]
            copies.append((new, MIRROR / "exports" / "fonts" / "woff2" / font.name))
    changed = [(a, b) for a, b in copies if not same(a, b)]
    for a, b in changed:
        b.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(a, b)
        print(f"updated {b.relative_to(ROOT)}")
    return [b for _, b in changed]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("src", type=Path, help="folder with tokens.json and exports/fonts/woff2/")
    args = parser.parse_args()

    src_tokens = args.src / "tokens.json"
    if not src_tokens.is_file():
        parser.error(f"{src_tokens} not found")
    data = json.loads(src_tokens.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or "color" not in data:
        parser.error(f"{src_tokens} does not look like a Purrimer token file")

    if not copy_tokens(args.src):
        print("unchanged")
        return 0
    subprocess.run(["uv", "version", "--bump", "patch"], cwd=ROOT, check=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
