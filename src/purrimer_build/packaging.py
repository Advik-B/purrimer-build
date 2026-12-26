"""`purrimer package`: turn a build folder into one folder per registry package.

The generator output stays as it is. This step copies each target next to the files a registry needs
(package.json, pyproject.toml, Cargo.toml, a README) and zips the targets that have no registry.
Avalonia is not here: its target already writes a packable .csproj.
"""

from __future__ import annotations

import json
import re
import shutil
from dataclasses import dataclass
from pathlib import Path

import jinja2

from .docs import REPOSITORY
from .engine import package_templates

# Package names carry the owner, so the bare name "Purrimer" stays free on every registry.
NPM_SCOPE = "advikwastaken"  # the npm username; the GitHub owner advik-b has no npm scope
PREFIX = "advik-purrimer"  # release archives
# PyPI: one distribution named after the owner (plain "advik" is taken); each target is an extra.
PYPI = "advik-ui"
# crates.io: one crate named after the owner; each Purrimer target is a feature, e.g. features = ["purrimer-slint"].
CRATE = "advik"

PACKAGED_TARGETS = ("css", "svelte", "solid", "qtwidgets", "qtquick", "slint", "design-system")
SEMVER = re.compile(r"^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$")

# Peer ranges. Keep in step with showcase/web/package.json and the PySide6 pin in pyproject.toml.
SVELTE_RANGE = "^5.0.0"
SOLID_RANGE = "^2.0.0"
PYSIDE_RANGE = ">=6.12"


@dataclass(frozen=True)
class Package:
    target: str
    kind: str  # npm, pypi, crate or archive
    name: str
    folder: str  # under the output folder


def packages(scope: str = NPM_SCOPE) -> list[Package]:
    return [
        Package("css", "npm", f"@{scope}/purrimer-css", "npm/purrimer-css"),
        Package("svelte", "npm", f"@{scope}/purrimer-svelte", "npm/purrimer-svelte"),
        Package("solid", "npm", f"@{scope}/purrimer-solid", "npm/purrimer-solid"),
        Package("qtwidgets", "pypi", PYPI, "pypi/purrimer-qtwidgets"),
        Package("qtquick", "archive", f"{PREFIX}-qtquick", "archive/purrimer-qtquick"),
        Package("slint", "crate", CRATE, f"crate/{CRATE}"),
        Package("slint", "archive", f"{PREFIX}-slint", "archive/purrimer-slint"),
        Package("design-system", "archive", f"{PREFIX}-design-system", "archive/purrimer-design-system"),
    ]


def _env() -> jinja2.Environment:
    return jinja2.Environment(
        loader=jinja2.FileSystemLoader(str(package_templates() / "packages")),
        undefined=jinja2.StrictUndefined,
        trim_blocks=True,
        lstrip_blocks=True,
        keep_trailing_newline=True,
        autoescape=False,
    )


def _copy(src: Path, dest: Path) -> None:
    if not src.exists():
        raise FileNotFoundError(f"{src} is missing: run `purrimer build` for this target first")
    if src.is_dir():
        shutil.copytree(src, dest, dirs_exist_ok=True)
    else:
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dest)


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def _render(env: jinja2.Environment, template: str, dest: Path, **context) -> None:
    _write(dest, env.get_template(template).render(**context))


def _notice() -> Path:
    return package_templates() / "packages" / "NOTICE.md"


def _license() -> Path:
    return package_templates() / "packages" / "LICENSE"


def build_package(dist: Path, out: Path, pkg: Package, version: str, context: dict) -> Path:
    env = _env()
    root = out / pkg.folder
    if root.exists():
        shutil.rmtree(root)
    root.mkdir(parents=True)
    _copy(_notice(), root / "NOTICE.md")
    _copy(_license(), root / "LICENSE")
    ctx = {**context, "pkg": pkg, "version": version}
    if pkg.kind != "pypi" and pkg.target != "design-system":
        _copy(dist / "docs" / pkg.target, root / "docs")

    if pkg.kind == "npm":
        # The stylesheets point at ../fonts/woff2/, so the fonts sit next to the target folder as in dist/.
        _copy(dist / "fonts" / "woff2", root / "fonts" / "woff2")
        source = "css" if pkg.target == "css" else "src"
        _copy(dist / pkg.target, root / source)
        if pkg.target != "css":
            # svelte-package or tsc turns src/ into dist/ in CI; tsconfig.json drives both and is not published.
            _render(env, f"npm/{pkg.target}.tsconfig.json.j2", root / "tsconfig.json", **ctx)
        if pkg.target == "solid":
            # tsc only emits scripts, so the stylesheets go straight to dist/; ../fonts/woff2/ still resolves.
            for css in sorted((root / "src").glob("*.css")):
                (root / "dist").mkdir(exist_ok=True)
                css.rename(root / "dist" / css.name)
        _render(env, f"npm/{pkg.target}.package.json.j2", root / "package.json", **ctx)
        _render(env, f"npm/{pkg.target}.README.md.j2", root / "README.md", **ctx)
    elif pkg.kind == "pypi":
        # One distribution, one import package per Qt target; extras only pull in PySide6.
        _copy(dist / "qtwidgets" / "purrimer_qt", root / "purrimer_qt")
        _copy(dist / "qtquick" / "Purrimer", root / "purrimer_quick" / "qml" / "Purrimer")
        # The docs sit inside the import packages, or the wheel would leave them out.
        _copy(dist / "docs" / "qtwidgets", root / "purrimer_qt" / "docs")
        _copy(dist / "docs" / "qtquick", root / "purrimer_quick" / "docs")
        _render(env, "pypi/purrimer_quick.py.j2", root / "purrimer_quick" / "__init__.py", **ctx)
        _render(env, "pypi/pyproject.toml.j2", root / "pyproject.toml", **ctx)
        _render(env, "pypi/README.md.j2", root / "README.md", **ctx)
    elif pkg.kind == "crate":
        _copy(dist / "slint", root / "purrimer-slint")
        _render(env, "crate/Cargo.toml.j2", root / "Cargo.toml", **ctx)
        _render(env, "crate/lib.rs.j2", root / "src" / "lib.rs", **ctx)
        _render(env, "crate/README.md.j2", root / "README.md", **ctx)
    elif pkg.kind == "archive":
        _copy(dist / pkg.target, root / pkg.target)
        _render(env, f"archive/{pkg.target}.README.md.j2", root / "README.md", **ctx)
        archive = shutil.make_archive(str(out / "archive" / f"{pkg.name}-{version}"), "zip", root)
        return Path(archive)
    else:
        raise ValueError(pkg.kind)
    return root


def package_all(dist: Path, out: Path, version: str, targets: tuple[str, ...], scope: str = NPM_SCOPE) -> list[Path]:
    if not SEMVER.match(version):
        raise ValueError(f"'{version}' is not a SemVer version such as 1.2.3 or 1.2.3-preview.1")
    context = {
        "repository": REPOSITORY,
        "scope": scope,
        "svelte_range": SVELTE_RANGE,
        "solid_range": SOLID_RANGE,
        "pyside_range": PYSIDE_RANGE,
        "pypi_version": pypi_version(version),
    }
    made = []
    for pkg in packages(scope):
        if pkg.target in targets:
            made.append(build_package(dist, out, pkg, version, context))
    _write(out / "packages.json", json.dumps([p.__dict__ for p in packages(scope) if p.target in targets], indent=2))
    return made


def pypi_version(version: str) -> str:
    """1.2.3-preview.1 -> 1.2.3rc1, 1.2.3-alpha.2 -> 1.2.3a2: PEP 440 has no free-form suffix."""
    core, _, pre = version.partition("-")
    if not pre:
        return core
    label, _, number = pre.partition(".")
    marks = {"alpha": "a", "a": "a", "beta": "b", "b": "b", "rc": "rc", "preview": "rc", "pre": "rc"}
    if label not in marks or not (number or "0").isdigit():
        return f"{core}.dev0"
    return f"{core}{marks[label]}{number or 0}"
