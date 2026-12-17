"""Writes a component's [style] in each target's own terms.

Cascading targets (CSS, Avalonia) get one rule per style layer. Binding targets (QML, Slint, PySide) get one
expression per property that picks the value from the axis values and states. Either way the template supplies only
structure: which selector or binding realises each part's property.
"""

from __future__ import annotations

from collections.abc import Callable

from .components import Component
from .enums import cs_member, slint_member
from .naming import num
from .style import KEYWORDS, Lang, Pill, Style

TokFn = Callable[[str], str]


def _is_token(v: object) -> bool:
    return isinstance(v, str) and v not in KEYWORDS


# CSS

CSS_PROPS = {
    "bg": ("background",),
    "border": ("border-color",),
    "fg": ("color",),
    "shadow": ("box-shadow",),
    "borderWidth": ("border-width",),
    "radius": ("border-radius",),
    "height": ("height",),
    "padX": ("padding-inline",),
    "gap": ("gap",),
    "size": ("width", "height"),
    "fontSize": ("font-size",),
    "lineHeight": ("line-height",),
    "fontWeight": ("font-weight",),
}


def css_value(tok: TokFn) -> Callable[[object, str], str]:
    def fmt(v: object, prop: str) -> str:
        if isinstance(v, Pill):
            return tok("borderRadius-full")
        if _is_token(v):
            return tok(v)
        if isinstance(v, (int, float)):
            return num(v) if prop == "fontWeight" else f"{num(v)}px"
        return str(v)

    return fmt


def css_rules(
    c: Component,
    tok: TokFn,
    root: str,
    parts: dict[str, str | tuple[str, dict[str, str]]],
    axes: dict[str, str],
    states: dict[str, str | list[str]],
) -> str:
    """CSS rules for every style layer.

    root: the root selector, e.g. ".pm-button".
    parts: part -> selector suffix ("" for the root element, " svg" for a child), or (suffix, {prop: css property})
        to realise some properties differently (a focus ring as an outline). Parts left out are the template's job.
    axes: axis -> selector for one value, with {} for the value, e.g. ".pm-button--{}".
    states: state -> pseudo-class, or a list of them.
    """
    style = c.style
    fmt = css_value(tok)
    out: list[str] = []
    for layer in style.ordered():
        base = root if layer.axis is None else axes[layer.axis].format(layer.value)
        pseudo = states.get(layer.state, "") if layer.state else ""
        pseudos = pseudo if isinstance(pseudo, list) else [pseudo]
        if layer.state and not pseudo:
            continue
        blocks: dict[str, list[str]] = {}
        for part, props in layer.parts.items():
            if part not in parts:
                continue
            spec = parts[part]
            suffix, override = (spec, {}) if isinstance(spec, str) else spec
            decls = blocks.setdefault(suffix, [])
            for prop, value in props.items():
                if value == "pill":
                    value = Pill()
                if prop in override:
                    names = (override[prop],) if override[prop] else ()
                else:
                    names = CSS_PROPS[prop]
                for name in names:
                    decls.append(f"{name}: {fmt(value, prop)};")
        for suffix, decls in blocks.items():
            if not decls:
                continue
            selector = ", ".join(f"{base}{p}{suffix}" for p in pseudos)
            out.append(f"{selector} {{ {' '.join(decls)} }}")
    return "\n".join(out)


# Avalonia

FONT_WEIGHTS = {400: "Normal", 500: "Medium", 600: "SemiBold", 700: "Bold"}
QML_WEIGHTS = {400: "Font.Normal", 500: "Font.Medium", 600: "Font.DemiBold", 700: "Font.Bold"}


def ava_value(tok: TokFn, tokx: Callable[[str, str], str], px: Callable[[str], float]):
    def length(v: object) -> float:
        return px(v) if _is_token(v) else float(v)

    def fmt(v: object, prop: str) -> str:
        if v == "transparent":
            return "Transparent"
        if prop == "fontWeight":
            return FONT_WEIGHTS[int(v)]
        if prop == "padX":
            return f"{num(length(v))},0"
        if prop == "borderWidth":
            return tokx(v, "Thickness") if _is_token(v) else num(v)
        if isinstance(v, Pill):
            if v.height is None:
                raise ValueError("a pill radius needs a height in the same part")
            return num(length(v.height) / 2)
        if _is_token(v):
            return tok(v)
        return num(v)

    return fmt


class AvaloniaStyle:
    def __init__(self, setters: str, styles: str):
        self.setters = setters
        self.styles = styles


def ava_style(
    c: Component,
    fmt: Callable[[object, str], str],
    props: dict[str, str],
    axes: dict[str, str],
    states: dict[str, str],
    indent: str = "    ",
) -> AvaloniaStyle:
    """Setters and nested styles for a ControlTheme.

    props: "part.prop" -> "Property" for a property of the control itself, or ("/template/ Type#name", "Property")
        for one inside its template. Properties left out are the template's job.
    axes: axis -> selector for one value, e.g. ".{}" for a class or "[Tone={}]" for an enum property.
    states: state -> pseudo-class, e.g. {"hover": ":pointerover"}.
    """
    setters: list[str] = []
    styles: list[str] = []
    for layer in c.style.ordered():
        if layer.state and layer.state not in states:
            continue
        sel = "^"
        if layer.axis is not None:
            # A property selector ([Tone={}]) matches the C# enum member; a class (.{}) keeps the value.
            axis = axes[layer.axis]
            sel += axis.format(cs_member(layer.value) if axis.startswith("[") else layer.value)
        if layer.state:
            sel += states[layer.state]
        groups: dict[str, list[str]] = {}
        for part, pprops in layer.parts.items():
            for prop, value in pprops.items():
                if value == "pill":
                    axes_ = {layer.axis: layer.value} if layer.axis else {}
                    value = c.style.resolve(part, prop, layer.state, **axes_)
                key = f"{part}.{prop}"
                if key not in props or (prop == "shadow" and value == "none"):
                    continue
                target = props[key]
                inside, name = target if isinstance(target, (tuple, list)) else ("", target)
                groups.setdefault(inside, []).append(f'<Setter Property="{name}" Value="{fmt(value, prop)}" />')
        for inside, lines in groups.items():
            if sel == "^" and not inside:
                setters.extend(lines)
                continue
            selector = f"{sel} {inside}" if inside else sel
            body = "\n".join(f"{indent}  {line}" for line in lines)
            styles.append(f'{indent}<Style Selector="{selector}">\n{body}\n{indent}</Style>')
    return AvaloniaStyle("\n".join(f"{indent}{s}" for s in setters), "\n".join(styles))


# Binding targets


def qml_lang(tok: TokFn) -> Lang:
    def fmt(v: object, prop: str) -> str:
        if isinstance(v, Pill):
            return "height / 2"
        if v == "transparent":
            return '"transparent"'
        if prop == "fontWeight":
            return QML_WEIGHTS[int(v)]
        if _is_token(v):
            return tok(v)
        return num(v)

    return Lang(fmt, eq_op="===")


def slint_lang(tok: TokFn) -> Lang:
    def fmt(v: object, prop: str) -> str:
        if isinstance(v, Pill):
            return "self.height / 2"
        if v == "transparent":
            return "transparent"
        if _is_token(v):
            return tok(v)
        if prop == "fontWeight":
            return num(v)
        return f"{num(v)}px"

    return Lang(fmt, enum_literal=lambda enum, value: f"{enum}.{slint_member(value)}")


def py_lang(tok: TokFn, px: Callable[[str], float]) -> Lang:
    def fmt(v: object, prop: str) -> str:
        if isinstance(v, Pill):
            h = px(v.height) if _is_token(v.height) else v.height
            return num(h / 2)
        if _is_token(v) or v == "transparent":
            return tok(v) if _is_token(v) else repr(v)
        return num(v)

    return Lang(fmt, or_op="or", python=True)


def style_globals(lang: Lang) -> dict:
    """sx(c, part, prop, when): one expression for a property; sv(c, part, prop, **axes): one fixed value."""

    def sx(c: Component, part: str, prop: str, when: dict[str, str] | None = None) -> str:
        return c.style.expr(part, prop, lang, when or {})

    def sv(c: Component, part: str, prop: str, state: str | None = None, **axes: str) -> str:
        value = c.style.resolve(part, prop, state, **axes)
        if value is None:
            raise KeyError(f"{c.name}: nothing sets {part}.{prop}")
        return lang.value(value, prop)

    def sraw(c: Component, part: str, prop: str, state: str | None = None, **axes: str) -> object:
        """The value itself, for templates that do arithmetic on it."""
        value = c.style.resolve(part, prop, state, **axes)
        if isinstance(value, Pill):
            value = value.height / 2
        return value

    return {"sx": sx, "sv": sv, "sraw": sraw}


__all__ = ["Style", "ava_style", "css_rules", "py_lang", "qml_lang", "slint_lang", "style_globals"]
