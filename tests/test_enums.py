from pathlib import Path

import pytest

from purrimer_build.cli import component_roots
from purrimer_build.components import Component, Prop, discover
from purrimer_build.enums import collect, cs_member, py_member, slint_member, ts_member


def comp(name: str, *props: Prop) -> Component:
    return Component(name, "Test", "", Path("."), list(props))


def test_member_names() -> None:
    assert [cs_member(v) for v in ("", "inView", "hLine")] == ["Auto", "InView", "HLine"]
    assert [py_member(v) for v in ("", "inView", "hLine")] == ["AUTO", "IN_VIEW", "H_LINE"]
    assert [slint_member(v) for v in ("", "inView", "hLine")] == ["auto", "in-view", "h-line"]
    assert ts_member("startsWith") == "StartsWith"


def test_type_name_defaults_to_component_and_prop() -> None:
    c = comp("TextReveal", Prop("by", "enum", "word", values=("word", "letter")))
    assert c.enum_type("by") == "TextRevealBy"
    assert list(collect([c])) == ["TextRevealBy"]


def test_shared_type_needs_the_same_values() -> None:
    a = comp("A", Prop("kind", "enum", "", values=("", "sleepy", "playful"), enum="MotionKind"))
    b = comp("B", Prop("kind", "enum", "", values=("", "sleepy", "playful"), enum="MotionKind"))
    assert list(collect([a, b])) == ["MotionKind"]
    c = comp("C", Prop("kind", "enum", "sleepy", values=("sleepy", "playful"), enum="MotionKind"))
    with pytest.raises(ValueError, match="MotionKind"):
        collect([a, c])


def test_rejects_a_bad_default_and_clashing_members() -> None:
    with pytest.raises(ValueError, match="default"):
        collect([comp("A", Prop("size", "enum", "huge", values=("small", "large")))])
    with pytest.raises(ValueError, match="same member"):
        collect([comp("A", Prop("tone", "enum", "", values=("", "auto")))])


def test_type_name_cannot_shadow_a_component() -> None:
    a = comp("List", Prop("widget", "enum", "a", values=("a", "b")))
    with pytest.raises(ValueError, match="component"):
        collect([a, comp("ListWidget")])


def test_every_shipped_enum_prop_has_a_type() -> None:
    components = discover(component_roots([]))
    found = collect(components)
    assert found["MotionKind"].values == ("", "sleepy", "playful")
    assert "TextRevealBy" in found
