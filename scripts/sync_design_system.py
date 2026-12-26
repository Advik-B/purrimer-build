"""Mirror the Purrimer design system from claude.ai into design-system/, tokens and fonts included.

    uv run scripts/sync_design_system.py status LISTING         # files to download, and files to delete
    uv run scripts/sync_design_system.py apply LISTING FOLDER   # update design-system/, tokens/ and the version

LISTING is the saved result of the artifact tool `list_files`. FOLDER holds the files that `status` named, as
`read_file` saved them: `apply` finds each one by its sha256, so the file names do not matter. If one is missing it
stops before it changes anything.

A change bumps the patch version like scripts/sync_tokens.py does, because the packages ship these docs.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path, PurePosixPath

from sync_tokens import ROOT, copy_tokens

MIRROR = ROOT / "design-system"
PREFIX = "project/"
# Static cuts of Mona Sans and Quicksand under the names their licences reserve, see NOTICE.md.
# `purrimer build` makes the same fonts with other names.
SKIPPED = ("exports/fonts/ttf/",)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_listing(path: Path) -> dict[str, str]:
    """Path under design-system/ -> sha256."""
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        # A saved tool result: text blocks, one of which is the JSON.
        texts = [block.get("text", "") for block in data]
        data = next((json.loads(t) for t in texts if t.startswith("{")), {})
    files = {}
    for entry in data.get("files", []):
        name = entry["path"]
        if not name.startswith(PREFIX):
            continue
        rel = name.removeprefix(PREFIX)
        if rel.startswith(SKIPPED):
            continue
        if ".." in PurePosixPath(rel).parts or rel.startswith("/") or "\\" in rel:
            raise ValueError(f"unsafe path in the listing: {name}")
        files[rel] = entry["sha256"]
    if "tokens.json" not in files or "README.md" not in files:
        raise ValueError(f"{path} does not look like a listing of the Purrimer design system")
    return files


def compare(files: dict[str, str]) -> tuple[list[str], list[str]]:
    """Files that are new or changed, and files in the mirror that the design system no longer has."""
    changed = [rel for rel, digest in files.items() if not (MIRROR / rel).is_file() or sha256(MIRROR / rel) != digest]
    present = {p.relative_to(MIRROR).as_posix() for p in MIRROR.rglob("*") if p.is_file()}
    return sorted(changed), sorted(present - files.keys())


def apply(files: dict[str, str], source: Path) -> int:
    changed, removed = compare(files)
    downloads = {sha256(p): p for p in source.rglob("*") if p.is_file()} if changed else {}
    missing = [rel for rel in changed if files[rel] not in downloads]
    if missing:
        print("Not in the download folder:\n  " + "\n  ".join(PREFIX + rel for rel in missing), file=sys.stderr)
        return 1
    for rel in changed:
        dest = MIRROR / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(downloads[files[rel]], dest)
    for rel in removed:
        (MIRROR / rel).unlink()
    tokens = copy_tokens(MIRROR)
    if not changed and not removed and not tokens:
        print("unchanged")
        return 0
    print(f"{len(changed)} updated, {len(removed)} removed")
    subprocess.run(["uv", "version", "--bump", "patch"], cwd=ROOT, check=True)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    s = sub.add_parser("status", help="show what differs from the design system")
    s.add_argument("listing", type=Path)
    a = sub.add_parser("apply", help="copy the downloaded files into the repository")
    a.add_argument("listing", type=Path)
    a.add_argument("folder", type=Path)
    args = parser.parse_args()
    try:
        files = load_listing(args.listing)
    except ValueError as error:
        parser.error(str(error))
    if args.command == "apply":
        return apply(files, args.folder)
    changed, removed = compare(files)
    for rel in changed:
        print(f"download {PREFIX}{rel}")
    for rel in removed:
        print(f"delete {rel}")
    if not changed and not removed:
        print("unchanged")
    return 0


if __name__ == "__main__":
    sys.exit(main())
