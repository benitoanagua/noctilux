from django import template
from django.conf import settings
from django.templatetags.static import static
from django.utils.html import format_html
from django.utils.safestring import mark_safe

from noctilux_django.experience import render_experience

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
        '<link rel="stylesheet" href="{}">\n<script src="{}" defer></script>',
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


@register.simple_tag
def noctilux_experience(
    artifact, flow_id, current_state_id, project_conventions=None,
    collections=None, field_values=None, media_sources=None,
):
    """Render one Experience Artifact state; application code owns all behavior."""
    result = render_experience(
        artifact,
        flow_id,
        current_state_id,
        project_conventions=project_conventions,
        collections=collections,
        field_values=field_values,
        media_sources=media_sources,
    )
    if not result["valid"]:
        return format_html(
            '<div class="nx-experience-error" role="alert">{}</div>',
            "; ".join(error["message"] for error in result["errors"]),
        )
    return mark_safe(result["html"])
