from django import template
from django.conf import settings
from django.templatetags.static import static
from django.utils.html import format_html

register = template.Library()


def _static_path(setting_name, default):
    return static(getattr(settings, setting_name, default))


@register.simple_tag
def noctilux_assets():
    """Render the shared Noctilux stylesheet and, by default, behavior bundle."""
    css_url = _static_path("NOCTILUX_CSS_PATH", "noctilux/noctilux.css")
    if not getattr(settings, "NOCTILUX_INCLUDE_JS", True):
        return format_html('<link rel="stylesheet" href="{}">', css_url)

    js_url = _static_path("NOCTILUX_JS_PATH", "noctilux/noctilux.iife.js")
    return format_html(
        '<link rel="stylesheet" href="{}">\\n<script src="{}" defer></script>',
        css_url,
        js_url,
    )


@register.simple_tag
def noctilux_recipe_assets():
    """Render the optional recipe stylesheet without changing the base bundle."""
    css_url = _static_path(
        "NOCTILUX_RECIPES_CSS_PATH",
        "noctilux/patterns/ui-recipes.css",
    )
    return format_html('<link rel="stylesheet" href="{}">', css_url)
