import * as React from "react";
import {
  getAvailableActions,
  readExperienceArtifact,
  resolveExperienceVisuals,
  resolveTransition,
  validateExperienceArtifact,
  validateProjectConventions
} from "noctilux/experience";
import experienceSchema from "noctilux/experience.schema" with { type: "json" };
import projectConventionsSchema from "noctilux/project-conventions.schema" with { type: "json" };

type JsonRecord = Record<string, unknown>;
type ActionEvent = {
  actionId: string;
  transition: ReturnType<typeof resolveTransition>;
  item?: JsonRecord;
};
type RenderContext = {
  flow: JsonRecord;
  currentStateId: string;
  availableActions: Set<string>;
  collections: Record<string, JsonRecord[]>;
  fieldValues: Record<string, string>;
  mediaSources: Record<string, string>;
  onAction?: (event: ActionEvent) => void;
  onFieldChange?: (fieldId: string, value: string, item?: JsonRecord) => void;
  diagnostics: Array<{ code: string; element_id: string; message: string }>;
};

export type TranslateExperienceOptions = {
  artifact: unknown;
  flowId: string;
  currentStateId: string;
  projectConventions?: unknown;
  collections?: Record<string, JsonRecord[]>;
  fieldValues?: Record<string, string>;
  mediaSources?: Record<string, string>;
  onAction?: (event: ActionEvent) => void;
  onFieldChange?: (fieldId: string, value: string, item?: JsonRecord) => void;
  className?: string;
};

function asText(value: unknown, fallback = ""): string {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return fallback;
}

function renderElement(element: JsonRecord, context: RenderContext, item?: JsonRecord): React.ReactNode {
  const id = asText(element.id);
  const kind = asText(element.kind);
  const authoredLabel = asText(element.label, asText(element.description));
  const itemValue = item && Object.hasOwn(item, id) ? item[id] : undefined;

  switch (kind) {
    case "text":
      return React.createElement("span", {
        key: id,
        "data-nx-element": id
      }, asText(itemValue, authoredLabel));

    case "group":
      return React.createElement("div", {
        key: id,
        className: "nx-experience-group",
        "data-nx-element": id
      }, ...(Array.isArray(element.children)
        ? element.children.map((child) => renderElement(child as JsonRecord, context, item))
        : []));

    case "field": {
      const field = (element.field ?? {}) as JsonRecord;
      const controlledValue = itemValue ?? context.fieldValues[id] ?? "";
      const purpose = asText(field.purpose);
      return React.createElement("label", {
        key: id,
        className: "nx-experience-field",
        "data-nx-element": id
      },
      React.createElement("span", null, authoredLabel),
      React.createElement("input", {
        type: purpose === "search" ? "search" : "text",
        name: id,
        value: asText(controlledValue),
        placeholder: asText(field.placeholder),
        required: field.required === true,
        readOnly: typeof context.onFieldChange !== "function",
        "aria-label": authoredLabel,
        onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
          context.onFieldChange?.(id, event.currentTarget.value, item)
      }));
    }

    case "action": {
      if (!context.availableActions.has(id)) return null;
      const transition = resolveTransition({
        flow: context.flow,
        currentStateId: context.currentStateId,
        trigger: { type: "action", action_id: id }
      });
      if (transition.status !== "matched") {
        context.diagnostics.push({
          code: "ACTION_TRANSITION_UNRESOLVED",
          element_id: id,
          message: "The action is available but does not resolve to one declared transition."
        });
        return null;
      }
      return React.createElement("button", {
        key: id,
        type: "button",
        className: "nx-btn nx-btn-primary",
        disabled: typeof context.onAction !== "function",
        "data-nx-action": id,
        onClick: () => context.onAction?.({ actionId: id, transition, item })
      }, authoredLabel);
    }

    case "collection": {
      const values = context.collections[id] ?? [];
      if (!Array.isArray(values)) {
        context.diagnostics.push({
          code: "COLLECTION_DATA_INVALID",
          element_id: id,
          message: "Collection data must be an array of records."
        });
        return null;
      }
      return React.createElement("ul", {
        key: id,
        className: "nx-experience-collection",
        "data-nx-collection": id,
        "aria-label": authoredLabel || undefined
      }, ...values.map((record, index) => {
        if (!record || typeof record !== "object" || Array.isArray(record)) {
          context.diagnostics.push({
            code: "COLLECTION_ITEM_INVALID",
            element_id: id,
            message: `Collection item at index ${index} must be an object.`
          });
          return null;
        }
        const row = record as JsonRecord;
        const rowKey = asText(row.id, String(index));
        return React.createElement("li", {
          key: rowKey,
          "data-nx-collection-item": id
        }, ...(Array.isArray(element.item_template)
          ? element.item_template.map((child) => renderElement(child as JsonRecord, context, row))
          : []));
      }));
    }

    case "media": {
      const media = (element.media ?? {}) as JsonRecord;
      const source = typeof itemValue === "string" ? itemValue : context.mediaSources[id] ?? "";
      const alternativeText = asText(media.alternative_text, authoredLabel);
      if (!source) {
        context.diagnostics.push({
          code: "MEDIA_SOURCE_MISSING",
          element_id: id,
          message: "No media source was supplied for this media element."
        });
        return React.createElement("span", {
          key: id,
          role: "img",
          "aria-label": alternativeText,
          "data-nx-element": id,
          "data-nx-unresolved": "media-source"
        }, alternativeText);
      }
      return React.createElement("img", {
        key: id,
        src: source,
        alt: alternativeText,
        "data-nx-element": id
      });
    }

    case "separator":
      return React.createElement("hr", { key: id, "data-nx-element": id });

    default:
      context.diagnostics.push({
        code: "UNSUPPORTED_ELEMENT_KIND",
        element_id: id,
        message: `Unsupported Experience Artifact element kind: ${kind}.`
      });
      return null;
  }
}

const regionTags: Record<string, string> = {
  header: "header",
  navigation: "nav",
  main: "main",
  aside: "aside",
  footer: "footer",
  toolbar: "div",
  content: "section",
  contextual: "aside",
  auxiliary: "section"
};

function renderSurface(
  surface: JsonRecord,
  presentationStateId: string,
  visual: JsonRecord,
  context: RenderContext
): React.ReactElement {
  const presentationState = (surface.states as JsonRecord[]).find((state) => state.id === presentationStateId) as JsonRecord;
  const surfaceRole = asText(surface.role);
  if (surfaceRole === "dialog" || surfaceRole === "overlay") {
    context.diagnostics.push({
      code: "SURFACE_INTERACTION_UNSUPPORTED",
      element_id: asText(surface.id),
      message: `Surface role ${surfaceRole} requires host-specific focus and overlay behavior.`
    });
  }
  const regions = (surface.regions as JsonRecord[]).map((region) => {
    const role = asText(region.role);
    const tag = regionTags[role] ?? "section";
    const layout = (region.layout ?? {}) as JsonRecord;
    if (layout.mode === "overlay") {
      context.diagnostics.push({
        code: "LAYOUT_MODE_UNSUPPORTED",
        element_id: asText(region.id),
        message: "Overlay layout requires host-specific positioning behavior."
      });
    }
    if (layout.responsive === "collapse-secondary") {
      context.diagnostics.push({
        code: "RESPONSIVE_RULE_UNSUPPORTED",
        element_id: asText(region.id),
        message: "collapse-secondary requires an explicit secondary-region contract."
      });
    }
    const children = Array.isArray(region.elements)
      ? region.elements.map((element) => renderElement(element as JsonRecord, context))
      : [];
    return React.createElement(tag, {
      key: asText(region.id),
      className: "nx-experience-region",
      "aria-label": role === "toolbar" ? asText(region.id) : undefined,
      role: role === "toolbar" ? "toolbar" : undefined,
      "data-nx-region": asText(region.id),
      "data-nx-region-role": role,
      "data-nx-layout": asText(layout.mode) || undefined,
      "data-nx-responsive": asText(layout.responsive) || undefined
    }, ...children);
  });

  const stateKind = asText(presentationState.kind);
  const stateDescription = asText(presentationState.description);
  const stateNotice = stateDescription && stateKind !== "ready"
    ? React.createElement("p", {
        key: "state-description",
        role: stateKind === "error" ? "alert" : "status",
        className: "nx-experience-state-description"
      }, stateDescription)
    : null;

  return React.createElement("section", {
    key: asText(surface.id),
    className: "nx-experience-surface",
    "aria-label": asText(surface.name),
    "data-nx-surface": asText(surface.id),
    "data-nx-surface-role": asText(surface.role),
    "data-nx-presentation-state": presentationStateId,
    "data-nx-state-kind": stateKind,
    "data-nx-density": asText(visual.density) || undefined,
    "data-nx-emphasis": asText(visual.emphasis) || undefined,
    "data-nx-token-refs": Array.isArray(visual.token_refs) ? visual.token_refs.join(" ") : undefined,
    "aria-busy": stateKind === "loading" ? "true" : undefined
  }, stateNotice, ...regions);
}

/**
 * Translate a validated Experience Artifact state into React elements.
 * Application data and action execution are supplied by the consuming application.
 */
export function translateExperienceToReact(options: TranslateExperienceOptions) {
  const diagnostics: RenderContext["diagnostics"] = [];
  if (!options || typeof options !== "object") {
    return {
      valid: false,
      errors: [{ code: "RENDER_OPTIONS_REQUIRED", path: "", message: "Renderer options are required." }],
      diagnostics,
      element: null
    };
  }
  let artifact: JsonRecord;
  try {
    artifact = readExperienceArtifact(options?.artifact) as JsonRecord;
  } catch (error) {
    return {
      valid: false,
      errors: [{ code: "EXPERIENCE_ARTIFACT_PARSE_ERROR", path: "", message: (error as Error).message }],
      diagnostics,
      element: null
    };
  }

  const artifactResult = validateExperienceArtifact(artifact, experienceSchema);
  if (!artifactResult.valid) {
    return { valid: false, errors: artifactResult.errors, diagnostics, element: null };
  }

  if (options.projectConventions !== undefined) {
    const conventionsResult = validateProjectConventions(options.projectConventions, projectConventionsSchema);
    if (!conventionsResult.valid) {
      return { valid: false, errors: conventionsResult.errors, diagnostics, element: null };
    }
  }

  const flow = (artifact.flows as JsonRecord[]).find((candidate) => candidate.id === options.flowId);
  if (!flow) {
    return {
      valid: false,
      errors: [{ code: "FLOW_NOT_FOUND", path: "/flows", message: `Unknown flow: ${options.flowId}.` }],
      diagnostics,
      element: null
    };
  }

  const state = (flow.states as JsonRecord[]).find((candidate) => candidate.id === options.currentStateId);
  if (!state) {
    return {
      valid: false,
      errors: [{ code: "STATE_NOT_FOUND", path: "/flows", message: `Unknown state: ${options.currentStateId}.` }],
      diagnostics,
      element: null
    };
  }

  const visuals = resolveExperienceVisuals({
    artifact,
    projectConventions: options.projectConventions
  });
  const context: RenderContext = {
    flow,
    currentStateId: options.currentStateId,
    availableActions: new Set(getAvailableActions(flow, options.currentStateId)),
    collections: options.collections ?? {},
    fieldValues: options.fieldValues ?? {},
    mediaSources: options.mediaSources ?? {},
    onAction: options.onAction,
    onFieldChange: options.onFieldChange,
    diagnostics
  };

  const surfaces = (state.presentation as JsonRecord[]).map((presentation) => {
    const surface = (artifact.surfaces as JsonRecord[]).find((candidate) => candidate.id === presentation.surface_id) as JsonRecord;
    return renderSurface(
      surface,
      asText(presentation.presentation_state_id),
      visuals[asText(surface.id)].visual,
      context
    );
  });

  const element = React.createElement("div", {
    className: options.className ? `nx-experience ${options.className}` : "nx-experience",
    "data-nx-experience": artifact.id,
    "data-nx-flow": options.flowId,
    "data-nx-state": options.currentStateId,
    "data-nx-diagnostic-count": diagnostics.length
  }, ...surfaces);

  return { valid: true, errors: [], diagnostics, element };
}

export function ExperienceRenderer(options: TranslateExperienceOptions): React.ReactElement {
  const result = translateExperienceToReact(options);
  if (!result.valid || !result.element) {
    const errors = result.errors ?? [];
    return React.createElement("div", {
      role: "alert",
      className: "nx-experience-error"
    }, ...errors.map((error, index) => React.createElement("p", {
      key: `${error.code}-${index}`
    }, `[${error.code}] ${error.message}`)));
  }
  return result.element;
}
