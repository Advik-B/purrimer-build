import hashlib
import json
import sys
import zipfile
from pathlib import Path

import pytest

from purrimer_build.docs import EXAMPLE_TITLES, page_for
from purrimer_build.packaging import PACKAGED_TARGETS, package_all
from purrimer_build.targets import ALL_TARGETS

from .conftest import ROOT, TOKENS

sys.path.insert(0, str(ROOT / "scripts"))

import sync_design_system  # noqa: E402

MIRROR = ROOT / "design-system"
PAGE = """# Button

[Design guidelines](../../design-system/components/Button/README.md)

## Examples

### CSS

<img src="../screenshots/css/Button-blanc.png">

### CSS, classless

plain html

### Slint

```slint
### not a heading
```

### Solid

solid code
"""


def test_mirror_has_the_whole_design_system() -> None:
    for rel in ("README.md", "animations.md", "mobile.md", "platforms.md", "sound.md", "design-system.json"):
        assert (MIRROR / rel).is_file(), rel
    for rel in ("tokens.css", "api/tokens.md", "components/bundle.js", "components/Button/preview.html"):
        assert (MIRROR / rel).is_file(), rel


def test_mirror_and_generator_use_the_same_tokens() -> None:
    assert (MIRROR / "tokens.json").read_bytes() == TOKENS.read_bytes()
    for font in (ROOT / "tokens" / "fonts").glob("*.woff2"):
        assert (MIRROR / "fonts" / font.name).read_bytes() == font.read_bytes()


def test_mirror_leaves_out_fonts_with_reserved_names() -> None:
    # Unchanged variable fonts may keep the names; static cuts may not, see NOTICE.md.
    assert not list(MIRROR.rglob("*.ttf"))


def test_page_keeps_one_target() -> None:
    page = page_for(PAGE, "slint")
    assert "### Slint" in page and "### not a heading" in page
    assert "### CSS" not in page and "solid code" not in page
    assert "](../design-system/components/Button/README.md)" in page


def test_css_page_keeps_the_classless_example() -> None:
    page = page_for(PAGE, "css")
    assert "### CSS\n" in page and "plain html" in page and "### Slint" not in page
    assert 'src="https://raw.githubusercontent.com/' in page


@pytest.mark.parametrize("target", ALL_TARGETS)
def test_build_writes_docs_for_every_target(built: Path, target: str) -> None:
    docs = built / "docs" / target
    button = (docs / "components" / "Button.md").read_text(encoding="utf-8")
    assert f"### {EXAMPLE_TITLES[target]}\n" in button
    guide = docs / "design-system" / "components" / "Button" / "README.md"
    assert guide.is_file()
    assert "](../design-system/components/Button/README.md)" in button


def test_packages_ship_the_docs(built: Path, tmp_path: Path) -> None:
    package_all(built, tmp_path, "1.2.3", PACKAGED_TARGETS)
    for docs in (
        "npm/purrimer-css/docs",
        "npm/purrimer-svelte/docs",
        "npm/purrimer-solid/docs",
        "pypi/purrimer-qtwidgets/purrimer_qt/docs",
        "pypi/purrimer-qtwidgets/purrimer_quick/docs",
        "crate/advik/docs",
    ):
        assert (tmp_path / docs / "components" / "Button.md").is_file(), docs
        assert (tmp_path / docs / "design-system" / "README.md").is_file(), docs
    with zipfile.ZipFile(tmp_path / "archive" / "advik-purrimer-design-system-1.2.3.zip") as archive:
        names = set(archive.namelist())
    assert {"design-system/README.md", "design-system/components/bundle.js", "README.md"} <= names


@pytest.fixture
def design(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    """A small mirror to sync into. Tokens and the version bump are stubbed: they touch the repository."""
    mirror = tmp_path / "mirror"
    mirror.mkdir()
    (mirror / "README.md").write_text("old", encoding="utf-8")
    (mirror / "gone.md").write_text("gone", encoding="utf-8")
    monkeypatch.setattr(sync_design_system, "MIRROR", mirror)
    monkeypatch.setattr(sync_design_system, "copy_tokens", lambda src: [])
    monkeypatch.setattr(sync_design_system.subprocess, "run", lambda *a, **k: None)
    return mirror


def _listing(path: Path, files: dict[str, bytes]) -> Path:
    entries = [{"path": name, "sha256": hashlib.sha256(data).hexdigest()} for name, data in files.items()]
    path.write_text(json.dumps([{"type": "text", "text": json.dumps({"files": entries})}]), encoding="utf-8")
    return path


def test_sync_matches_downloads_by_hash(design: Path, tmp_path: Path) -> None:
    files = {"project/README.md": b"new", "project/tokens.json": b"{}", "project/exports/fonts/ttf/A.ttf": b"font"}
    listing = _listing(tmp_path / "listing.json", {**files, "index.html": b"page"})
    wanted = sync_design_system.load_listing(listing)
    assert sync_design_system.compare(wanted) == (["README.md", "tokens.json"], ["gone.md"])

    downloads = tmp_path / "downloads"
    downloads.mkdir()
    (downloads / "blob-1.md").write_bytes(b"new")
    assert sync_design_system.apply(wanted, downloads) == 1
    assert (design / "README.md").read_text(encoding="utf-8") == "old"

    (downloads / "blob-2.json").write_bytes(b"{}")
    assert sync_design_system.apply(wanted, downloads) == 0
    assert (design / "README.md").read_text(encoding="utf-8") == "new"
    assert not (design / "gone.md").exists()
    assert sync_design_system.compare(wanted) == ([], [])


def test_sync_rejects_paths_outside_the_mirror(tmp_path: Path) -> None:
    listing = _listing(tmp_path / "listing.json", {"project/../evil.py": b"x"})
    with pytest.raises(ValueError):
        sync_design_system.load_listing(listing)
