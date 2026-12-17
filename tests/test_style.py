from pathlib import Path

import pytest

from purrimer_build.cli import component_roots
from purrimer_build.components import discover
from purrimer_build.model import Tokens
from purrimer_build.style import Lang, Pill, check_tokens, load_style

ROOT = Path(__file__).resolve().parents[1]
ENUMS = {"variant": ("default", "primary", "invisible")}
DEFAULTS = {"variant": "default"}


def style(raw: dict):
    spec = {"parts": {"root": "", "label": ""}, "style": raw}
    return load_style("Thing", spec, ENUMS, DEFAULTS)


SPEC = {
    "base": {"root": {"bg": "rest", "height": 28}, "label": {"fg": "ink"}},
    "hover": {"root": {"bg": "hover"}},
    "disabled": {"root": {"bg": "off"}, "label": {"fg": "off-ink"}},
    "variant": {
        "primary": {"root": {"bg": "p-rest"}, "hover": {"root": {"bg": "p-hover"}}},
        "invisible": {"root": {"bg": "transparent"}, "disabled": {"root": {"bg": "transparent"}}},
    },
}


def test_states_beat_axis_values_and_disabled_beats_everything():
    s = style(SPEC)
    assert s.resolve("root", "bg") == "rest"
    assert s.resolve("root", "bg", variant="primary") == "p-rest"
    assert s.resolve("root", "bg", "hover", variant="primary") == "p-hover"
    assert s.resolve("root", "bg", "disabled", variant="primary") == "off"
    assert s.resolve("root", "bg", "disabled", variant="invisible") == "transparent"
    assert s.resolve("label", "fg", "hover", variant="primary") == "ink"


def test_expression_branches_on_state_then_axis():
    lang = Lang(lambda v, prop: str(v))
    when = {"variant": "v", "disabled": "!on", "hover": "hov"}
    assert style(SPEC).expr("root", "bg", lang, when) == (
        '!on ? (v == "invisible" ? transparent : off) : '
        'hov ? (v == "primary" ? p-hover : hover) : '
        'v == "primary" ? p-rest : v == "invisible" ? transparent : rest'
    )
    # A state the template cannot detect falls back to rest.
    assert style(SPEC).expr("label", "fg", lang, {"variant": "v"}) == "ink"


def test_python_expressions():
    lang = Lang(lambda v, prop: repr(v), or_op="or", python=True)
    out = style(SPEC).expr("label", "fg", lang, {"disabled": "not on"})
    assert out == "'off-ink' if not on else 'ink'"
    assert eval(out, {"on": False}) == "off-ink"


def test_pill_takes_half_the_height():
    s = style({"base": {"root": {"height": 24, "radius": "pill"}}})
    assert s.resolve("root", "radius") == Pill(24)


@pytest.mark.parametrize(
    ("raw", "message"),
    [
        ({"base": {"frame": {"bg": "x"}}}, "unknown part"),
        ({"base": {"root": {"colour": "x"}}}, "unknown property"),
        ({"variant": {"loud": {}}}, "is not one of"),
        ({"focus": {}}, "expected base"),
        ({"base": {"root": {"bg": "pill"}}}, "does not apply"),
    ],
)
def test_bad_specs_fail_loudly(raw, message):
    with pytest.raises(ValueError, match=message):
        style(raw)


def test_every_styled_component_names_real_tokens_of_the_right_kind():
    tokens = Tokens.load(ROOT / "tokens" / "tokens.json")
    styled = [c for c in discover(component_roots([])) if c.style]
    assert {"Button", "Chip", "Label"} <= {c.name for c in styled}
    for comp in styled:
        check_tokens(comp.style, tokens.kind)


def test_wrong_token_kind_is_caught():
    tokens = Tokens.load(ROOT / "tokens" / "tokens.json")
    s = style({"base": {"root": {"bg": "control-medium-size"}}})
    with pytest.raises(ValueError, match="wants a color token"):
        check_tokens(s, tokens.kind)


def test_generated_css_keeps_disabled_last(built):
    css = (built / "css" / "purrimer-components.css").read_text(encoding="utf-8")
    button = css[css.index("/* Button */") : css.index("/* IconButton */")]
    assert button.index(".pm-button--primary:hover") < button.index(".pm-button:disabled")
    assert ".pm-chip--success { background: var(--bgColor-success-muted); color: var(--fgColor-success); }" in css


def test_generated_avalonia_tone_styles(built):
    axaml = (built / "avalonia" / "Purrimer" / "Themes" / "Label.axaml").read_text(encoding="utf-8")
    assert '<Style Selector="^[Tone=severe]">' in axaml
    assert "PmBgColorSevereEmphasis" in axaml
