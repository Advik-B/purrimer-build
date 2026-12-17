"""Component styling as data.

component.toml names a component's parts and, in [style], which token or value each part uses, per variant, size or
tone and per interaction state. Templates then only describe structure: they say how a part's property is realised
on their toolkit (a CSS property, an Avalonia setter, a QML binding) and ask this module for the values.

    [parts]
    root = "The frame."
    label = "The text."

    [style.base]                       # every button
    root = { bg = "button-default-bgColor-rest", height = "control-medium-size" }
    label = { fg = "fgColor-default", fontSize = 14, fontWeight = 600 }

    [style.hover]                      # any button, hovered
    root = { bg = "button-default-bgColor-hover" }

    [style.variant.primary]            # variant = "primary", at rest
    root = { bg = "button-primary-bgColor-rest" }

    [style.variant.primary.hover]      # variant = "primary", hovered
    root = { bg = "button-primary-bgColor-hover" }

An axis is any enum prop (variant, size, tone). A value is a token name, a number (px for lengths), "transparent", or
"pill" for a radius of half the height. Layers apply in this order, later ones winning:

    base, then each axis value, then for each state (hover, active, disabled): the state, then each axis value's state

so a state beats an axis value at rest, and disabled beats everything, the same as the CSS cascade the web target
emits. Expression targets (QML, Slint, PySide) treat the states as exclusive: disabled, then active, then hover.
"""

from __future__ import annotations

import itertools
from collections.abc import Callable
from dataclasses import dataclass, field

STATES = ("hover", "active", "disabled")
# Priority when a target picks one state: disabled wins over a press, a press over a hover.
STATE_PRIORITY = ("disabled", "active", "hover")

# Every style property and the token kind it takes.
PROPS = {
    "bg": "color",
    "border": "color",
    "fg": "color",
    "shadow": "shadow",
    "borderWidth": "length",
    "radius": "length",
    "height": "length",
    "padX": "length",
    "gap": "length",
    "size": "length",
    "fontSize": "length",
    "lineHeight": "length",
    "fontWeight": "weight",
}
KEYWORDS = {"transparent": ("color",), "none": ("shadow",), "pill": ("length",)}


@dataclass(frozen=True)
class Pill:
    """A radius of half the part's height. `height` is the resolved height value, when the part has one."""

    height: object = None


@dataclass
class Layer:
    axis: str | None
    value: str | None
    state: str | None
    parts: dict[str, dict[str, object]]

    def applies(self, state: str | None, axes: dict[str, str]) -> bool:
        if self.state is not None and self.state != state:
            return False
        return self.axis is None or axes.get(self.axis) == self.value


@dataclass
class Style:
    component: str
    parts: dict[str, str] = field(default_factory=dict)
    axes: dict[str, tuple[str, ...]] = field(default_factory=dict)
    defaults: dict[str, str] = field(default_factory=dict)
    layers: list[Layer] = field(default_factory=list)
    # axis -> its enum type name, for targets that compare against enum members.
    enum_types: dict[str, str] = field(default_factory=dict)

    def __bool__(self) -> bool:
        return bool(self.layers)

    # Reading

    def resolve(self, part: str, prop: str, state: str | None = None, **axes: str) -> object:
        """The value of one property for one axis combination and state, or None when nothing sets it."""
        axes = {**self.defaults, **axes}
        value = None
        for layer in self.ordered():
            if layer.applies(state, axes) and prop in layer.parts.get(part, {}):
                value = layer.parts[part][prop]
        if value == "pill":
            return Pill(self.resolve(part, "height", state, **axes))
        return value

    def props(self, part: str) -> list[str]:
        """Properties of a part that any layer sets, in PROPS order."""
        used = {p for layer in self.layers for p in layer.parts.get(part, {})}
        return [p for p in PROPS if p in used]

    def ordered(self) -> list[Layer]:
        """Layers in cascade order: base and axis values at rest, then each state."""
        rest = [layer for layer in self.layers if layer.state is None]
        by_state = [layer for s in STATES for layer in self.layers if layer.state == s]
        return rest + by_state

    def axes_of(self, part: str, prop: str) -> list[str]:
        return [
            a for a in self.axes if any(layer.axis == a and prop in layer.parts.get(part, {}) for layer in self.layers)
        ]

    def states_of(self, part: str, prop: str) -> list[str]:
        return [
            s
            for s in STATE_PRIORITY
            if any(layer.state == s and prop in layer.parts.get(part, {}) for layer in self.layers)
        ]

    def table(self, axis: str, cells: list[tuple[str, str]], state: str | None = None) -> dict[str, list]:
        """{axis value: [value of each (part, prop) cell]}, for targets that keep a lookup table per tone."""
        return {v: [self.resolve(p, q, state, **{axis: v}) for p, q in cells] for v in self.axes[axis]}

    # Expressions for targets that bind properties to conditions

    def expr(self, part: str, prop: str, lang: Lang, when: dict[str, str]) -> str:
        """One expression in `lang` giving the property for every axis value and state.

        `when` maps each axis the template exposes to the code that reads it, and each state the template can
        detect to the code that tests it; states it leaves out fall back to rest.
        """
        axes = self.axes_of(part, prop)
        missing = [a for a in axes if a not in when]
        if missing:
            raise KeyError(f"{self.component}: {part}.{prop} varies by {missing}; the template must pass them")
        combos = [dict(zip(axes, vals, strict=True)) for vals in itertools.product(*(self.axes[a] for a in axes))]

        def grid(state: str | None) -> tuple:
            return tuple(self.resolve(part, prop, state, **combo) for combo in combos)

        rest = grid(None)
        if None in rest:
            raise KeyError(f"{self.component}: nothing sets {part}.{prop}")
        branches: list[tuple[list[str], tuple]] = []
        for state in self.states_of(part, prop):
            if state not in when:
                continue
            g = grid(state)
            if branches and branches[-1][1] == g:
                branches[-1][0].append(state)
            else:
                branches.append(([state], g))
        # A trailing branch equal to rest changes nothing.
        while branches and branches[-1][1] == rest:
            branches.pop()

        def switch(g: tuple) -> str:
            return self._switch(axes, combos, g, lang, when, prop)

        out = switch(rest)
        for states, g in reversed(branches):
            cond = lang.any([when[s] for s in states])
            out = lang.ternary(cond, switch(g), out)
        return out

    def _switch(self, axes, combos, g, lang, when, prop) -> str:
        cells = dict(zip(range(len(combos)), g, strict=True))
        values = set(map(_key, g))
        if len(values) == 1:
            return lang.value(g[0], prop)
        # Branch on the first axis that changes the value; the axis default is the fallback.
        for axis in axes:
            groups: dict[str, list[int]] = {}
            for i, combo in enumerate(combos):
                groups.setdefault(combo[axis], []).append(i)
            subs = {v: tuple(cells[i] for i in idx) for v, idx in groups.items()}
            if len(set(map(_key_tuple, subs.values()))) > 1:
                break
        rest_axes = [a for a in axes if a != axis]
        sub_combos = [c for c in combos if c[axis] == self.axes[axis][0]]
        sub_combos = [{a: c[a] for a in rest_axes} for c in sub_combos]
        default = self.defaults.get(axis, self.axes[axis][0])
        out = self._switch(rest_axes, sub_combos, subs[default], lang, when, prop)
        seen: list[tuple[list[str], tuple]] = []
        for v in self.axes[axis]:
            if _key_tuple(subs[v]) == _key_tuple(subs[default]):
                continue
            for entry in seen:
                if _key_tuple(entry[1]) == _key_tuple(subs[v]):
                    entry[0].append(v)
                    break
            else:
                seen.append(([v], subs[v]))
        for vals, sub in reversed(seen):
            cond = lang.any([lang.eq(when[axis], v, self.enum_types.get(axis, "")) for v in vals])
            out = lang.ternary(cond, self._switch(rest_axes, sub_combos, sub, lang, when, prop), out)
        return out


def _key(v: object) -> str:
    return repr(v)


def _key_tuple(t: tuple) -> tuple:
    return tuple(map(_key, t))


@dataclass
class Lang:
    """How a target writes conditions and values."""

    fmt: Callable[[object, str], str]
    eq_op: str = "=="
    or_op: str = "||"
    python: bool = False
    # (enum type, value) -> the member, for targets with typed enums; None compares against the string.
    enum_literal: Callable[[str, str], str] | None = None

    def value(self, v: object, prop: str) -> str:
        return self.fmt(v, prop)

    def eq(self, var: str, value: str, enum_type: str = "") -> str:
        if self.enum_literal and enum_type:
            return f"{var} {self.eq_op} {self.enum_literal(enum_type, value)}"
        return f'{var} {self.eq_op} "{value}"'

    def any(self, conds: list[str]) -> str:
        if len(conds) == 1:
            return conds[0]
        return "(" + f" {self.or_op} ".join(conds) + ")"

    def ternary(self, cond: str, yes: str, no: str) -> str:
        if self.python:
            return f"{_wrap(yes, ' if ')} if {cond} else {no}"
        return f"{cond} ? {_wrap(yes, ' ? ')} : {no}"


def _wrap(text: str, marker: str) -> str:
    return f"({text})" if marker in text else text


def load_style(component: str, spec: dict, enum_props: dict[str, tuple[str, ...]], defaults: dict[str, str]) -> Style:
    """Parses and checks [parts] and [style]. Token names are checked later, against tokens.json."""
    parts = dict(spec.get("parts", {}))
    raw = spec.get("style", {})
    style = Style(component, parts)
    if not raw:
        return style

    def where(*path: str) -> str:
        return f"{component}: style." + ".".join(path)

    def take(table: dict, axis, value, state, path) -> Layer:
        layer_parts = {}
        for key, props in table.items():
            if key in STATES or (axis is None and key in enum_props):
                continue
            if key not in parts:
                raise ValueError(f"{where(*path, key)}: unknown part {key!r}; declare it under [parts]")
            if not isinstance(props, dict):
                raise ValueError(f"{where(*path, key)}: expected a table of properties")
            for prop, value_ in props.items():
                if prop not in PROPS:
                    raise ValueError(f"{where(*path, key, prop)}: unknown property; one of {sorted(PROPS)}")
                if isinstance(value_, bool) or not isinstance(value_, (str, int, float)):
                    raise ValueError(f"{where(*path, key, prop)}: expected a token name or a number")
                if isinstance(value_, str) and value_ in KEYWORDS and PROPS[prop] not in KEYWORDS[value_]:
                    raise ValueError(f"{where(*path, key, prop)}: {value_!r} does not apply to {prop}")
            layer_parts[key] = dict(props)
        return Layer(axis, value, state, layer_parts)

    for key, table in raw.items():
        if key == "base":
            style.layers.append(take(table, None, None, None, ("base",)))
        elif key in STATES:
            style.layers.append(take(table, None, None, key, (key,)))
        elif key in enum_props:
            style.axes[key] = enum_props[key]
            style.defaults[key] = defaults[key]
            for value, sub in table.items():
                if value not in enum_props[key]:
                    raise ValueError(f"{where(key, value)}: {value!r} is not one of {list(enum_props[key])}")
                style.layers.append(take(sub, key, value, None, (key, value)))
                for state in STATES:
                    if state in sub:
                        style.layers.append(take(sub[state], key, value, state, (key, value, state)))
        else:
            raise ValueError(f"{where(key)}: expected base, a state {STATES} or an enum prop {sorted(enum_props)}")
    # Axes in prop order, so branches come out in a stable order.
    style.axes = {a: enum_props[a] for a in enum_props if a in style.axes}
    return style


def check_tokens(style: Style, kind_of: Callable[[str], str]) -> None:
    """Fails when a style names an unknown token or a token of the wrong kind for its property."""
    for layer in style.layers:
        for part, props in layer.parts.items():
            for prop, value in props.items():
                if not isinstance(value, str) or value in KEYWORDS:
                    continue
                try:
                    kind = kind_of(value)
                except KeyError:
                    raise KeyError(f"{style.component}: {part}.{prop} names unknown token {value!r}") from None
                if kind != PROPS[prop]:
                    raise ValueError(
                        f"{style.component}: {part}.{prop} wants a {PROPS[prop]} token, {value!r} is a {kind}"
                    )
