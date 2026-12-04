"""Server-side renderer for Noctilux Experience Artifact v0.2.0.

The renderer materializes presentation only. The Django application remains
responsible for executing actions, updating state, validating domain input,
loading data, authorization and persistence.
"""
from __future__ import annotations

import copy
import html
import json
import re
from typing import Any

_ID = re.compile(r"^[a-z][a-z0-9-]*$")
_REGION_TAGS = {
    "header": "header", "navigation": "nav", "main": "main",
    "aside": "aside", "footer": "footer", "toolbar": "div",
    "content": "section", "contextual": "aside", "auxiliary": "section",
}
_VISUAL_KEYS = {"density", "emphasis", "token_refs"}


def _escape(value: Any) -> str:
    return html.escape("" if value is None else str(value), quote=True)


def _object(value: Any) -> bool:
    return isinstance(value, dict)


def _parse_artifact(source: Any) -> dict[str, Any]:
    try:
        artifact = json.loads(source) if isinstance(source, str) else copy.deepcopy(source)
    except (TypeError, ValueError) as error:
        raise ValueError("Experience Artifact must be valid JSON.") from error
    if not _object(artifact):
        raise ValueError("Experience Artifact root must be an object.")
    return artifact


def _validate_artifact(artifact: dict[str, Any]) -> list[dict[str, str]]:
    errors: list[dict[str, str]] = []

    def error(code: str, path: str, message: str) -> None:
        errors.append({"code": code, "path": path, "message": message})

    if artifact.get("schema_version") != "0.2.0":
        error("SCHEMA_VERSION_UNSUPPORTED", "/schema_version", "Expected Experience Artifact schema version 0.2.0.")
    for key in ("id", "name", "intent", "surfaces", "flows"):
        if key not in artifact:
            error("REQUIRED_PROPERTY_MISSING", f"/{key}", f"Required property is missing: {key}.")
    if not _object(artifact.get("intent")) or not isinstance(artifact.get("intent", {}).get("goal"), str):
        error("INTENT_INVALID", "/intent", "Intent must be an object with a goal string.")
    if not isinstance(artifact.get("surfaces"), list) or not artifact.get("surfaces"):
        error("SURFACES_INVALID", "/surfaces", "At least one surface is required.")
    if not isinstance(artifact.get("flows"), list):
        error("FLOWS_INVALID", "/flows", "Flows must be an array.")
    ids: set[str] = set()

    def register(identifier: Any, path: str) -> None:
        if not isinstance(identifier, str) or not _ID.fullmatch(identifier):
            error("INVALID_ID", path, "IDs must be kebab-case and start with a lowercase letter.")
        elif identifier in ids:
            error("DUPLICATE_ID", path, f"ID is already used elsewhere in this artifact: {identifier}.")
        else:
            ids.add(identifier)

    surfaces: dict[str, dict[str, Any]] = {}
    actions: dict[str, str] = {}

    def visit(elements: Any, surface_id: str, path: str) -> None:
        if not isinstance(elements, list):
            error("ELEMENTS_INVALID", path, "Elements must be an array.")
            return
        for index, element in enumerate(elements):
            item_path = f"{path}/{index}"
            if not _object(element):
                error("ELEMENT_INVALID", item_path, "Element must be an object.")
                continue
            register(element.get("id"), f"{item_path}/id")
            kind = element.get("kind")
            if kind not in {"group", "text", "field", "collection", "action", "media", "separator"}:
                error("ELEMENT_KIND_INVALID", f"{item_path}/kind", "Unsupported element kind.")
            if kind == "action":
                if isinstance(element.get("id"), str):
                    actions[element["id"]] = surface_id
                if not _object(element.get("action")) or not element.get("label"):
                    error("ACTION_INVALID", item_path, "Action elements require a label and action definition.")
            if kind == "field" and (not element.get("label") or not _object(element.get("field"))):
                error("FIELD_INVALID", item_path, "Field elements require a label and field definition.")
            if kind == "media" and not _object(element.get("media")):
                error("MEDIA_INVALID", item_path, "Media elements require a media definition.")
            if kind == "collection":
                visit(element.get("item_template"), surface_id, f"{item_path}/item_template")
            if kind == "group":
                visit(element.get("children", []), surface_id, f"{item_path}/children")

    if isinstance(artifact.get("surfaces"), list):
        for index, surface in enumerate(artifact["surfaces"]):
            path = f"/surfaces/{index}"
            if not _object(surface):
                error("SURFACE_INVALID", path, "Surface must be an object.")
                continue
            register(surface.get("id"), f"{path}/id")
            state_ids: set[str] = set()
            states = surface.get("states")
            if not isinstance(states, list) or not states:
                error("SURFACE_STATES_INVALID", f"{path}/states", "Surface must declare presentation states.")
                states = []
            for state_index, state in enumerate(states):
                if not _object(state):
                    error("PRESENTATION_STATE_INVALID", f"{path}/states/{state_index}", "Presentation state must be an object.")
                    continue
                register(state.get("id"), f"{path}/states/{state_index}/id")
                if isinstance(state.get("id"), str):
                    state_ids.add(state["id"])
            regions = surface.get("regions")
            if not isinstance(regions, list) or not regions:
                error("SURFACE_REGIONS_INVALID", f"{path}/regions", "Surface must declare at least one region.")
                regions = []
            for region_index, region in enumerate(regions):
                region_path = f"{path}/regions/{region_index}"
                if not _object(region):
                    error("REGION_INVALID", region_path, "Region must be an object.")
                    continue
                register(region.get("id"), f"{region_path}/id")
                if region.get("role") not in _REGION_TAGS:
                    error("REGION_ROLE_INVALID", f"{region_path}/role", "Unsupported region role.")
                visit(region.get("elements", []), surface.get("id", ""), f"{region_path}/elements")
            if isinstance(surface.get("id"), str):
                surfaces[surface["id"]] = {"states": state_ids, "surface": surface}

    if isinstance(artifact.get("flows"), list):
        for flow_index, flow in enumerate(artifact["flows"]):
            path = f"/flows/{flow_index}"
            if not _object(flow):
                error("FLOW_INVALID", path, "Flow must be an object.")
                continue
            register(flow.get("id"), f"{path}/id")
            states = flow.get("states")
            if not isinstance(states, list) or not states:
                error("FLOW_STATES_INVALID", f"{path}/states", "Flow must declare states.")
                continue
            state_ids: set[str] = set()
            state_surfaces: dict[str, set[str]] = {}
            for state_index, state in enumerate(states):
                state_path = f"{path}/states/{state_index}"
                if not _object(state):
                    error("EXPERIENCE_STATE_INVALID", state_path, "Experience state must be an object.")
                    continue
                register(state.get("id"), f"{state_path}/id")
                if isinstance(state.get("id"), str):
                    state_ids.add(state["id"])
                presented: set[str] = set()
                presentations = state.get("presentation", [])
                if not isinstance(presentations, list):
                    error("PRESENTATION_INVALID", f"{state_path}/presentation", "State presentation must be an array.")
                    presentations = []
                for presentation_index, presentation in enumerate(presentations):
                    p_path = f"{state_path}/presentation/{presentation_index}"
                    if not _object(presentation):
                        error("PRESENTATION_INVALID", p_path, "Presentation must be an object.")
                        continue
                    surface_id = presentation.get("surface_id")
                    target = surfaces.get(surface_id) if isinstance(surface_id, str) else None
                    if not target:
                        error("UNKNOWN_PRESENTATION_SURFACE", f"{p_path}/surface_id", f"Unknown surface: {surface_id}.")
                    elif presentation.get("presentation_state_id") not in target["states"]:
                        error("UNKNOWN_PRESENTATION_STATE", f"{p_path}/presentation_state_id", "Presentation state does not belong to the referenced surface.")
                    if isinstance(surface_id, str):
                        presented.add(surface_id)
                if isinstance(state.get("id"), str):
                    state_surfaces[state["id"]] = presented
            initial = flow.get("initial_state_id")
            if not isinstance(initial, str) or initial not in state_ids:
                error("UNKNOWN_INITIAL_EXPERIENCE_STATE", f"{path}/initial_state_id", "Initial state is not declared.")
            adjacency = {state_id: [] for state_id in state_ids}
            triggers: set[tuple[str, str, str]] = set()
            transitions = flow.get("transitions", [])
            if not isinstance(transitions, list):
                error("TRANSITIONS_INVALID", f"{path}/transitions", "Transitions must be an array.")
                transitions = []
            for transition_index, transition in enumerate(transitions):
                t_path = f"{path}/transitions/{transition_index}"
                if not _object(transition):
                    error("TRANSITION_INVALID", t_path, "Transition must be an object.")
                    continue
                register(transition.get("id"), f"{t_path}/id")
                source, target = transition.get("from_state_id"), transition.get("to_state_id")
                trigger = transition.get("trigger") or {}
                if not isinstance(source, str) or source not in state_ids:
                    error("UNKNOWN_SOURCE_EXPERIENCE_STATE", f"{t_path}/from_state_id", "Transition source state is unknown.")
                if not isinstance(target, str) or target not in state_ids:
                    error("UNKNOWN_TARGET_EXPERIENCE_STATE", f"{t_path}/to_state_id", "Transition target state is unknown.")
                if isinstance(source, str) and source in state_ids and isinstance(target, str) and target in state_ids:
                    adjacency[source].append(target)
                if not _object(trigger) or trigger.get("type") not in {"action", "signal"}:
                    error("TRIGGER_INVALID", f"{t_path}/trigger", "Trigger must be an action or signal.")
                    continue
                reference = trigger.get("action_id") if trigger["type"] == "action" else trigger.get("signal_id")
                key = (str(source), trigger["type"], str(reference))
                if key in triggers:
                    error("AMBIGUOUS_TRANSITION", f"{t_path}/trigger", "Only one transition may exist for a source state and trigger.")
                triggers.add(key)
                if trigger["type"] == "action":
                    action_surface = actions.get(reference) if isinstance(reference, str) else None
                    if action_surface is None:
                        error("UNKNOWN_ACTION", f"{t_path}/trigger/action_id", f"Unknown action: {reference}.")
                    elif isinstance(source, str) and source in state_ids and action_surface not in state_surfaces.get(source, set()):
                        error("ACTION_NOT_PRESENTED_IN_SOURCE_STATE", f"{t_path}/trigger/action_id", "Action is not presented in the source state.")
            if isinstance(initial, str) and initial in state_ids:
                reachable = {initial}
                pending = [initial]
                while pending:
                    for target in adjacency.get(pending.pop(), []):
                        if target not in reachable:
                            reachable.add(target)
                            pending.append(target)
                for missing in state_ids - reachable:
                    error("UNREACHABLE_EXPERIENCE_STATE", f"{path}/states", f"Experience state is unreachable: {missing}.")

    return errors


def _resolve_visual(surface: dict[str, Any], conventions: Any) -> tuple[dict[str, Any], list[dict[str, str]]]:
    visual: dict[str, Any] = {"density": "comfortable"}
    diagnostics: list[dict[str, str]] = []
    layers = []
    if conventions is not None:
        if not _object(conventions) or conventions.get("schema_version") != "1.0.0":
            raise ValueError("Project conventions must be a v1.0.0 object.")
        project_visual = conventions.get("visual", {})
        if not _object(project_visual) or set(project_visual) - _VISUAL_KEYS:
            raise ValueError("Project visual conventions contain unsupported keys.")
        layers.append(("project", project_visual))
    layers.append(("experience", surface.get("visual", {})))
    for source, layer in layers:
        if not _object(layer) or set(layer) - _VISUAL_KEYS:
            raise ValueError(f"{source} visual conventions contain unsupported values.")
        for key, value in layer.items():
            allowed = {
                "density": {"comfortable", "compact", "spacious"},
                "emphasis": {"primary", "secondary", "subtle"},
            }
            if key in allowed and value not in allowed[key]:
                raise ValueError(f"Unsupported {source} visual {key}: {value}.")
            if key == "token_refs" and (
                not isinstance(value, list)
                or any(not isinstance(item, str) or not item for item in value)
                or len(value) != len(set(value))
            ):
                raise ValueError("token_refs must contain unique non-empty strings.")
            visual[key] = list(value) if isinstance(value, list) else value
    return visual, diagnostics


def _render_elements(
    elements: list[dict[str, Any]], *, flow: dict[str, Any], state_id: str,
    collections: dict[str, Any], field_values: dict[str, Any],
    media_sources: dict[str, Any], diagnostics: list[dict[str, str]],
    item: dict[str, Any] | None = None,
) -> str:
    output: list[str] = []
    available = {
        transition.get("trigger", {}).get("action_id")
        for transition in flow.get("transitions", [])
        if transition.get("from_state_id") == state_id
        and transition.get("trigger", {}).get("type") == "action"
    }
    for element in elements:
        identifier = element["id"]
        kind = element["kind"]
        label = element.get("label", element.get("description", ""))
        item_value = item.get(identifier) if item else None
        if kind == "text":
            output.append(f'<span data-nx-element="{_escape(identifier)}">{_escape(item_value if item_value is not None else label)}</span>')
        elif kind == "group":
            children = _render_elements(element.get("children", []), flow=flow, state_id=state_id,
                collections=collections, field_values=field_values, media_sources=media_sources,
                diagnostics=diagnostics, item=item)
            output.append(f'<div class="nx-experience-group" data-nx-element="{_escape(identifier)}">{children}</div>')
        elif kind == "field":
            definition = element["field"]
            value = item_value if item_value is not None else field_values.get(identifier, "")
            input_type = "search" if definition.get("purpose") == "search" else "text"
            required = " required" if definition.get("required") else ""
            output.append(
                f'<label class="nx-experience-field" data-nx-element="{_escape(identifier)}">'
                f'<span>{_escape(label)}</span><input type="{input_type}" name="{_escape(identifier)}" '
                f'data-nx-field="{_escape(identifier)}" value="{_escape(value)}" '
                f'placeholder="{_escape(definition.get("placeholder", ""))}"{required}></label>'
            )
        elif kind == "action":
            if identifier not in available:
                continue
            matches = [transition for transition in flow.get("transitions", [])
                if transition.get("from_state_id") == state_id
                and transition.get("trigger", {}).get("type") == "action"
                and transition.get("trigger", {}).get("action_id") == identifier]
            if len(matches) != 1:
                diagnostics.append({"code": "ACTION_TRANSITION_UNRESOLVED", "element_id": identifier,
                    "message": "Action does not resolve to exactly one outgoing transition."})
                continue
            transition = matches[0]
            item_context = ""
            if item is not None:
                item_context = f' data-nx-item="{_escape(json.dumps(item, separators=(",", ":"), ensure_ascii=False))}"'
            output.append(
                f'<button type="button" class="nx-btn nx-btn-primary" data-nx-action="{_escape(identifier)}" '
                f'data-nx-transition="{_escape(transition["id"])}" '
                f'data-nx-next-state="{_escape(transition["to_state_id"])}"{item_context}>{_escape(label)}</button>'
            )
        elif kind == "collection":
            rows = collections.get(identifier, [])
            if not isinstance(rows, list):
                diagnostics.append({"code": "COLLECTION_DATA_INVALID", "element_id": identifier,
                    "message": "Collection data must be an array of records."})
                continue
            rendered_rows = []
            for index, record in enumerate(rows):
                if not _object(record):
                    diagnostics.append({"code": "COLLECTION_ITEM_INVALID", "element_id": identifier,
                        "message": f"Collection item at index {index} must be an object."})
                    continue
                template = _render_elements(element.get("item_template", []), flow=flow, state_id=state_id,
                    collections=collections, field_values=field_values, media_sources=media_sources,
                    diagnostics=diagnostics, item=record)
                rendered_rows.append(f'<li data-nx-collection-item="{_escape(identifier)}">{template}</li>')
            output.append(f'<ul class="nx-experience-collection" data-nx-collection="{_escape(identifier)}" aria-label="{_escape(label)}">{"".join(rendered_rows)}</ul>')
        elif kind == "media":
            definition = element.get("media", {})
            source = item_value if isinstance(item_value, str) else media_sources.get(identifier)
            alt = definition.get("alternative_text", label)
            if not source:
                diagnostics.append({"code": "MEDIA_SOURCE_MISSING", "element_id": identifier,
                    "message": "No media source was supplied for this media element."})
                output.append(f'<span role="img" aria-label="{_escape(alt)}" data-nx-element="{_escape(identifier)}" data-nx-unresolved="media-source">{_escape(alt)}</span>')
            else:
                output.append(f'<img src="{_escape(source)}" alt="{_escape(alt)}" data-nx-element="{_escape(identifier)}">')
        elif kind == "separator":
            output.append(f'<hr data-nx-element="{_escape(identifier)}">')
        else:
            diagnostics.append({"code": "UNSUPPORTED_ELEMENT_KIND", "element_id": identifier,
                "message": f"Unsupported element kind: {kind}."})
    return "".join(output)


def render_experience(
    artifact: Any, flow_id: str, current_state_id: str, *,
    project_conventions: Any = None, collections: dict[str, Any] | None = None,
    field_values: dict[str, Any] | None = None, media_sources: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Render one flow state; return HTML, validation errors and non-fatal diagnostics."""
    diagnostics: list[dict[str, str]] = []
    try:
        parsed = _parse_artifact(artifact)
    except ValueError as error:
        return {"valid": False, "html": "", "errors": [{"code": "EXPERIENCE_ARTIFACT_PARSE_ERROR", "path": "", "message": str(error)}], "diagnostics": diagnostics}
    for option_name, option_value in (("collections", collections), ("field_values", field_values), ("media_sources", media_sources)):
        if option_value is not None and not _object(option_value):
            return {"valid": False, "html": "", "errors": [{"code": "RENDER_OPTIONS_INVALID", "path": f"/{option_name}", "message": f"{option_name} must be an object."}], "diagnostics": diagnostics}
    errors = _validate_artifact(parsed)
    if errors:
        return {"valid": False, "html": "", "errors": errors, "diagnostics": diagnostics}
    flow = next((candidate for candidate in parsed["flows"] if candidate["id"] == flow_id), None)
    if flow is None:
        return {"valid": False, "html": "", "errors": [{"code": "FLOW_NOT_FOUND", "path": "/flows", "message": f"Unknown flow: {flow_id}."}], "diagnostics": diagnostics}
    state = next((candidate for candidate in flow["states"] if candidate["id"] == current_state_id), None)
    if state is None:
        return {"valid": False, "html": "", "errors": [{"code": "STATE_NOT_FOUND", "path": "/flows", "message": f"Unknown state: {current_state_id}."}], "diagnostics": diagnostics}
    by_surface = {surface["id"]: surface for surface in parsed["surfaces"]}
    rendered_surfaces = []
    try:
        for presentation in state["presentation"]:
            surface = by_surface[presentation["surface_id"]]
            presentation_state = next(item for item in surface["states"] if item["id"] == presentation["presentation_state_id"])
            visual, _ = _resolve_visual(surface, project_conventions)
            role = surface["role"]
            if role in {"dialog", "overlay"}:
                diagnostics.append({"code": "SURFACE_INTERACTION_UNSUPPORTED", "element_id": surface["id"],
                    "message": f"Surface role {role} requires host-managed focus and overlay behavior."})
            regions = []
            for region in surface["regions"]:
                layout = region.get("layout", {})
                if layout.get("mode") == "overlay":
                    diagnostics.append({"code": "LAYOUT_MODE_UNSUPPORTED", "element_id": region["id"],
                        "message": "Overlay layout requires host-specific positioning behavior."})
                if layout.get("responsive") == "collapse-secondary":
                    diagnostics.append({"code": "RESPONSIVE_RULE_UNSUPPORTED", "element_id": region["id"],
                        "message": "collapse-secondary requires an explicit secondary-region contract."})
                content = _render_elements(region["elements"], flow=flow, state_id=current_state_id,
                    collections=collections or {}, field_values=field_values or {}, media_sources=media_sources or {},
                    diagnostics=diagnostics)
                tag = _REGION_TAGS[region["role"]]
                toolbar = ' role="toolbar"' if region["role"] == "toolbar" else ""
                regions.append(f'<{tag} class="nx-experience-region" data-nx-region="{_escape(region["id"])}" '
                    f'data-nx-region-role="{_escape(region["role"])}" data-nx-layout="{_escape(layout.get("mode", ""))}" '
                    f'data-nx-responsive="{_escape(layout.get("responsive", ""))}"{toolbar}>{content}</{tag}>')
            state_kind = presentation_state["kind"]
            description = presentation_state.get("description", "")
            notice = ""
            if description and state_kind != "ready":
                notice_role = "alert" if state_kind == "error" else "status"
                notice = f'<p class="nx-experience-state-description" role="{notice_role}">{_escape(description)}</p>'
            density = f' data-nx-density="{_escape(visual.get("density", ""))}"' if visual.get("density") else ""
            emphasis = f' data-nx-emphasis="{_escape(visual.get("emphasis", ""))}"' if visual.get("emphasis") else ""
            tokens = f' data-nx-token-refs="{_escape(" ".join(visual.get("token_refs", [])))}"' if visual.get("token_refs") else ""
            busy = ' aria-busy="true"' if state_kind == "loading" else ""
            rendered_surfaces.append(
                f'<section class="nx-experience-surface" aria-label="{_escape(surface["name"])}" '
                f'data-nx-surface="{_escape(surface["id"])}" data-nx-surface-role="{_escape(role)}" '
                f'data-nx-presentation-state="{_escape(presentation_state["id"])}" data-nx-state-kind="{_escape(state_kind)}"'
                f'{density}{emphasis}{tokens}{busy}>{notice}{"".join(regions)}</section>'
            )
    except ValueError as error:
        return {"valid": False, "html": "", "errors": [{"code": "VISUAL_CONVENTIONS_INVALID", "path": "/visual", "message": str(error)}], "diagnostics": diagnostics}
    markup = (f'<div class="nx-experience" data-nx-experience="{_escape(parsed["id"])}" '
        f'data-nx-flow="{_escape(flow_id)}" data-nx-state="{_escape(current_state_id)}">'
        f'{"".join(rendered_surfaces)}</div>')
    return {"valid": True, "html": markup, "errors": [], "diagnostics": diagnostics}
