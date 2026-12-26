import compileall
import json
import re
from pathlib import Path

import jinja2
import pytest

from purrimer_build.engine import GENERATED_NOTE, checked
from purrimer_build.model import Tokens
from purrimer_build.naming import kebab, snake

from .conftest import ROOT, TOKENS
from .test_components import CORE_AND_MOBILE


def test_targets_write_their_entry_files(built: Path) -> None:
    for rel in [
        "css/purrimer.css",
        "css/purrimer-components.css",
        "css/purrimer-classless.css",
        "svelte/index.ts",
        "solid/index.ts",
        "qtwidgets/purrimer_qt/__init__.py",
        "qtwidgets/purrimer_qt/qss/purrimer-blanc.qss",
        "qtquick/Purrimer/qmldir",
        "avalonia/Purrimer/Purrimer.axaml",
        "avalonia/Purrimer/Controls.axaml",
        "slint/purrimer.slint",
        "slint/purrimer-components.slint",
    ]:
        assert (built / rel).is_file(), rel


@pytest.mark.parametrize("name", sorted(CORE_AND_MOBILE))
def test_component_files_for_every_target(built: Path, name: str) -> None:
    assert (built / "svelte" / "components" / f"{name}.svelte").is_file()
    assert (built / "solid" / "components" / f"{name}.tsx").is_file()
    assert (built / "qtwidgets" / "purrimer_qt" / "components" / f"{snake(name)}.py").is_file()
    assert (built / "qtquick" / "Purrimer" / f"{name}.qml").is_file()
    assert (built / "avalonia" / "Purrimer" / "Themes" / f"{name}.axaml").is_file()
    assert (built / "slint" / "components" / f"{kebab(name)}.slint").is_file()


def _generated(built: Path) -> list[Path]:
    # design-system/ is copied as it is, not generated here.
    return [p for p in built.rglob("*") if p.is_file() and built / "design-system" not in p.parents]


def test_generated_files_carry_the_note(built: Path) -> None:
    for path in _generated(built):
        if path.suffix in {".css", ".ts", ".tsx", ".svelte", ".py", ".qml", ".js", ".axaml", ".cs", ".slint", ".qss"}:
            assert GENERATED_NOTE in path.read_text(encoding="utf-8"), path


def test_no_template_syntax_leaks(built: Path) -> None:
    for path in _generated(built):
        if path.suffix not in {".ttf", ".woff2", ".svg"}:
            text = path.read_text(encoding="utf-8")
            assert "{%" not in text and "{##" not in text, path


def test_generated_python_compiles(built: Path) -> None:
    assert compileall.compile_dir(str(built / "qtwidgets"), quiet=1)


def test_css_braces_balance(built: Path) -> None:
    for path in (built / "css").glob("*.css"):
        text = path.read_text(encoding="utf-8")
        assert text.count("{") == text.count("}"), path


def test_every_theme_gets_a_stylesheet(built: Path) -> None:
    themes = Tokens.load(TOKENS).themes
    for theme in themes:
        assert (built / "qtwidgets" / "purrimer_qt" / "qss" / f"purrimer-{theme}.qss").is_file()


def test_qt_tokens_json_parses(built: Path) -> None:
    data = json.loads((built / "qtwidgets" / "qt_tokens.json").read_text(encoding="utf-8"))
    assert data


def test_unknown_token_fails_the_render() -> None:
    tokens = Tokens.load(TOKENS)
    env = jinja2.Environment(undefined=jinja2.StrictUndefined)
    env.filters["tok"] = checked(tokens, lambda n: n)
    assert env.from_string('{{ "bgColor-default" | tok }}').render() == "bgColor-default"
    with pytest.raises(KeyError):
        env.from_string('{{ "bgColor-missing" | tok }}').render()


def _selectors(css: str) -> list[str]:
    """Selectors of every style rule, with comments, at-rule preludes and declarations dropped."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r'url\("[^"]*"\)', "", css)
    selectors = []
    for prelude in re.findall(r"([^{}]+)\{", css):
        prelude = prelude.strip()
        if prelude.startswith("@") or re.fullmatch(r"(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*", prelude):
            continue
        selectors += [s.strip() for s in _top_level_commas(prelude) if s.strip()]
    return selectors


def _top_level_commas(text: str) -> list[str]:
    parts, depth, start = [], 0, 0
    for i, ch in enumerate(text):
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        elif ch == "," and depth == 0:
            parts.append(text[start:i])
            start = i + 1
    return parts + [text[start:]]


def test_classless_css_uses_no_classes(built: Path) -> None:
    selectors = _selectors((built / "css" / "purrimer-classless.css").read_text(encoding="utf-8"))
    assert selectors
    assert not [s for s in selectors if re.search(r"\.[a-zA-Z_-]", s)]


def test_class_based_css_leaves_plain_elements_alone(built: Path) -> None:
    # purrimer.css and purrimer-components.css only style their own classes, the theme roots, the motion scopes
    # (which set custom properties only) and @font-face.
    for name in ("purrimer.css", "purrimer-components.css"):
        for selector in _selectors((built / "css" / name).read_text(encoding="utf-8")):
            scopes = (":root", "[data-theme", "[data-motion")
            allowed = selector.startswith(scopes) or re.search(r"\.(pm-|text-)", selector)
            assert allowed, f"{name}: {selector}"


def test_avalonia_target_is_a_packable_project(built: Path) -> None:
    project = (built / "avalonia" / "Advik.Purrimer.Avalonia.csproj").read_text(encoding="utf-8")
    assert "<AssemblyName>Advik.Purrimer.Avalonia</AssemblyName>" in project
    assert "<PackageId>Advik.Purrimer.Avalonia</PackageId>" in project
    assert '<AvaloniaResource Include="Purrimer/Fonts/**" />' in project
    assert (built / "avalonia" / "README.md").is_file()


def test_avalonia_project_uses_the_showcase_avalonia_version(built: Path) -> None:
    showcase = (ROOT / "showcase" / "avalonia" / "Showcase.csproj").read_text(encoding="utf-8")
    wanted = re.search(r'Include="Avalonia" Version="([^"]+)"', showcase)
    assert wanted
    project = (built / "avalonia" / "Advik.Purrimer.Avalonia.csproj").read_text(encoding="utf-8")
    assert f'Include="Avalonia" Version="{wanted.group(1)}"' in project


def test_static_fonts_drop_reserved_names(built: Path) -> None:
    from fontTools.ttLib import TTFont

    ttfs = sorted((built / "fonts" / "ttf").glob("*.ttf"))
    assert ttfs
    for path in ttfs:
        assert "Mona" not in path.name and "Quicksand" not in path.name
        names = TTFont(path)["name"]
        for rec in names.names:
            if rec.nameID in (1, 4, 6, 16):
                text = rec.toUnicode()
                assert "Mona" not in text and "Quicksand" not in text, (path.name, rec.nameID, text)
    qml = (built / "qtquick" / "Purrimer" / "Purrimer.qml").read_text(encoding="utf-8")
    assert '"Purrimer Rounded"' in qml and '"Quicksand"' not in qml
