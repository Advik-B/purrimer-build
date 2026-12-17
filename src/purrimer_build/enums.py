"""Typed enums for enum props.

Every prop with `type = "enum"` in a component.toml becomes a named enum type on the targets that have them: a C#
enum on Avalonia, a Slint enum, a StrEnum for PySide and a const object plus a union type for TypeScript. The type is
called <Component><Prop> (TextRevealBy) unless the prop names one with `enum = "..."`, which lets components that
pass a value to each other share a type (MotionKind).

The empty value "" means "not set, follow the default" in the specs; it becomes a member called auto.
"""

from __future__ import annotations

from dataclasses import dataclass

from .components import Component
from .naming import kebab, pascal, snake

EMPTY_MEMBER = "auto"


@dataclass(frozen=True)
class EnumType:
    name: str
    values: tuple[str, ...]
    doc: str = ""

    def members(self, case) -> list[tuple[str, str]]:
        """(member name, value) pairs, with the member name written by `case`."""
        return [(case(v), v) for v in self.values]


def _words(value: str) -> str:
    return EMPTY_MEMBER if value == "" else value


def cs_member(value: str) -> str:
    return pascal(_words(value))


def py_member(value: str) -> str:
    return snake(_words(value)).upper()


def slint_member(value: str) -> str:
    return kebab(_words(value))


def ts_member(value: str) -> str:
    return pascal(_words(value))


def enum_name(c: Component, prop: str) -> str:
    return c.enum_type(prop)


def collect(components: list[Component]) -> dict[str, EnumType]:
    """Every enum type the components use, by name. Fails when two props share a name but not the values."""
    found: dict[str, EnumType] = {}
    owner: dict[str, str] = {}
    names = {c.name for c in components}
    for c in components:
        for p in c.props:
            if p.type != "enum":
                continue
            name = enum_name(c, p.name)
            where = f"{c.name}.{p.name}"
            if name in names:
                raise ValueError(f"{where}: enum type {name!r} has the same name as a component")
            if not p.values:
                raise ValueError(f"{where}: an enum prop needs values")
            if p.default not in p.values:
                raise ValueError(f"{where}: default {p.default!r} is not one of {list(p.values)}")
            members = [cs_member(v).lower() for v in p.values]
            if len(set(members)) != len(members):
                raise ValueError(f"{where}: two values make the same member name: {list(p.values)}")
            if name in found and found[name].values != p.values:
                raise ValueError(
                    f"{where}: enum {name!r} is {list(found[name].values)} in {owner[name]}, {list(p.values)} here"
                )
            if name not in found:
                found[name] = EnumType(name, p.values, p.doc)
                owner[name] = where
    return dict(sorted(found.items()))


def used_by(c: Component) -> list[str]:
    """Enum types this component's props use, in prop order."""
    out: list[str] = []
    for p in c.props:
        if p.type == "enum":
            name = enum_name(c, p.name)
            if name not in out:
                out.append(name)
    return out


def enum_globals(member, literal) -> dict:
    """Template helpers for one target.

    etype(c, prop): the enum type of a prop.
    ev(c, prop, value): one value of it, written as the target writes enum values.
    edefault(c, prop): its default.
    enums_of(c, *extra): the enum types the component uses, plus any extra ones, for an import line.
    """

    def ev(c: Component, prop: str, value: str) -> str:
        p = c.prop(prop)
        if value not in p.values:
            raise KeyError(f"{c.name}.{prop}: {value!r} is not one of {list(p.values)}")
        return literal(enum_name(c, prop), member(value), value)

    def edefault(c: Component, prop: str) -> str:
        return ev(c, prop, c.prop(prop).default)

    def enums_of(c: Component, *extra: str) -> list[str]:
        return used_by(c) + [e for e in extra if e not in used_by(c)]

    return {"etype": enum_name, "ev": ev, "edefault": edefault, "enums_of": enums_of}


__all__ = ["EnumType", "collect", "cs_member", "enum_globals", "enum_name", "py_member", "slint_member", "ts_member"]
