import json
import tomllib
import zipfile
from pathlib import Path

import pytest

from purrimer_build.packaging import package_all, pypi_version


@pytest.fixture(scope="module")
def packaged(built: Path, tmp_path_factory: pytest.TempPathFactory) -> Path:
    out = tmp_path_factory.mktemp("packages")
    package_all(built, out, "1.2.3-preview.4", ("css", "svelte", "solid", "qtwidgets", "qtquick", "slint"))
    return out


@pytest.mark.parametrize("name", ["css", "svelte", "solid"])
def test_npm_packages_carry_the_owner_scope_and_version(packaged: Path, name: str) -> None:
    manifest = json.loads((packaged / "npm" / f"purrimer-{name}" / "package.json").read_text(encoding="utf-8"))
    assert manifest["name"] == f"@advikwastaken/purrimer-{name}"
    assert manifest["version"] == "1.2.3-preview.4"
    for target in manifest["files"]:
        if target != "dist":  # svelte-package or tsc makes dist/ later
            assert (packaged / "npm" / f"purrimer-{name}" / target).exists(), target


@pytest.mark.parametrize("name", ["css", "svelte", "solid"])
def test_npm_stylesheets_find_the_fonts(packaged: Path, name: str) -> None:
    # The stylesheets use ../fonts/woff2/, so the fonts sit one level above them.
    root = packaged / "npm" / f"purrimer-{name}"
    sheet = next(root.glob("*/purrimer.css"))
    assert 'url("../fonts/woff2/' in sheet.read_text(encoding="utf-8")
    assert list((root / "fonts" / "woff2").glob("*.woff2"))


def test_solid_stylesheets_skip_the_compiler(packaged: Path) -> None:
    root = packaged / "npm" / "purrimer-solid"
    assert (root / "dist" / "purrimer.css").is_file()
    assert not list((root / "src").glob("*.css"))


def test_python_package_keeps_the_import_name(packaged: Path) -> None:
    root = packaged / "pypi" / "purrimer-qtwidgets"
    project = tomllib.loads((root / "pyproject.toml").read_text(encoding="utf-8"))
    assert project["project"]["name"] == "advik-ui"
    assert project["project"]["optional-dependencies"]["purrimer-qt"] == ["PySide6>=6.12"]
    assert project["project"]["version"] == "1.2.3rc4"
    assert "purrimer_qt" in project["tool"]["uv"]["build-backend"]["module-name"]
    assert (root / "purrimer_qt" / "__init__.py").is_file()


def test_python_package_ships_the_qml_module(packaged: Path) -> None:
    root = packaged / "pypi" / "purrimer-qtwidgets"
    project = tomllib.loads((root / "pyproject.toml").read_text(encoding="utf-8"))
    assert project["project"]["optional-dependencies"]["purrimer-quick"] == ["PySide6>=6.12"]
    assert project["tool"]["uv"]["build-backend"]["module-name"] == ["purrimer_qt", "purrimer_quick"]
    assert (root / "purrimer_quick" / "qml" / "Purrimer" / "qmldir").is_file()
    helper = (root / "purrimer_quick" / "__init__.py").read_text(encoding="utf-8")
    compile(helper, "purrimer_quick/__init__.py", "exec")
    assert 'QML_DIR = Path(__file__).resolve().parent / "qml"' in helper


def test_crate_puts_slint_behind_a_feature(packaged: Path) -> None:
    root = packaged / "crate" / "advik"
    cargo = tomllib.loads((root / "Cargo.toml").read_text(encoding="utf-8"))
    assert cargo["package"]["name"] == "advik"
    assert cargo["features"]["default"] == []
    assert "purrimer-slint" in cargo["features"]
    assert cargo["package"]["version"] == "1.2.3-preview.4"
    assert cargo["package"]["license"] == "MIT"
    assert "LICENSE" in cargo["package"]["include"] and (root / "LICENSE").is_file()
    lib = (root / "src" / "lib.rs").read_text(encoding="utf-8")
    assert '#[cfg(feature = "purrimer-slint")]' in lib and '"/purrimer-slint"' in lib
    assert (root / "purrimer-slint" / "purrimer-components.slint").is_file()


@pytest.mark.parametrize(
    ("name", "inside"), [("qtquick", "qtquick/Purrimer/qmldir"), ("slint", "slint/purrimer.slint")]
)
def test_archives_hold_the_target_and_a_notice(packaged: Path, name: str, inside: str) -> None:
    with zipfile.ZipFile(packaged / "archive" / f"advik-purrimer-{name}-1.2.3-preview.4.zip") as archive:
        names = set(archive.namelist())
    assert {inside, "README.md", "NOTICE.md", "LICENSE"} <= names


@pytest.mark.parametrize(
    ("semver", "pep440"),
    [("1.2.3", "1.2.3"), ("1.2.3-preview.1", "1.2.3rc1"), ("1.2.3-alpha.2", "1.2.3a2"), ("0.0.0-ci.7", "0.0.0.dev0")],
)
def test_pypi_versions(semver: str, pep440: str) -> None:
    assert pypi_version(semver) == pep440


def test_rejects_versions_that_are_not_semver(built: Path, tmp_path: Path) -> None:
    with pytest.raises(ValueError):
        package_all(built, tmp_path, "v1.2", ("css",))
