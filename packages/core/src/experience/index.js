const ID_PATTERN = /^[a-z][a-z0-9-]*$/;

export class ExperienceArtifactParseError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ExperienceArtifactParseError";
    this.code = "EXPERIENCE_ARTIFACT_PARSE_ERROR";
  }
}

const escapePointer = (value) => String(value).replace(/~/g, "~0").replace(/\//g, "~1");
const addError = (errors, code, path, message) => errors.push({ code, path, message });

function resolveReference(root, reference) {
  if (!reference.startsWith("#/")) return undefined;
  return reference.slice(2).split("/").reduce((value, part) => value?.[part.replace(/~1/g, "/").replace(/~0/g, "~")], root);
}

function matchesType(value, type) {
  if (type === "object") return value !== null && typeof value === "object" && !Array.isArray(value);
  if (type === "array") return Array.isArray(value);
  if (type === "integer") return Number.isInteger(value);
  if (type === "number") return typeof value === "number" && Number.isFinite(value);
  if (type === "null") return value === null;
  return typeof value === type;
}

function validateSchema(value, definition, root, path, errors) {
  if (!definition || typeof definition !== "object") return;
  if (definition.$ref) {
    const target = resolveReference(root, definition.$ref);
    if (!target) {
      addError(errors, "SCHEMA_REFERENCE_UNRESOLVED", path, `Schema reference cannot be resolved: ${definition.$ref}`);
      return;
    }
    validateSchema(value, target, root, path, errors);
    return;
  }

  if (definition.type && !matchesType(value, definition.type)) {
    addError(errors, "TYPE_MISMATCH", path, `Expected ${definition.type}.`);
    return;
  }
  if (Object.hasOwn(definition, "const") && value !== definition.const) {
    addError(errors, "CONST_MISMATCH", path, `Expected the constant value ${JSON.stringify(definition.const)}.`);
  }
  if (definition.enum && !definition.enum.includes(value)) {
    addError(errors, "ENUM_MISMATCH", path, `Expected one of: ${definition.enum.join(", ")}.`);
  }
  if (typeof value === "string") {
    if (definition.minLength !== undefined && value.length < definition.minLength) {
      addError(errors, "STRING_TOO_SHORT", path, `Must contain at least ${definition.minLength} character(s).`);
    }
    if (definition.pattern && !new RegExp(definition.pattern).test(value)) {
      addError(errors, "PATTERN_MISMATCH", path, `Value does not match pattern ${definition.pattern}.`);
    }
  }
  if (Array.isArray(value)) {
    if (definition.minItems !== undefined && value.length < definition.minItems) {
      addError(errors, "ARRAY_TOO_SHORT", path, `Must contain at least ${definition.minItems} item(s).`);
    }
    if (definition.uniqueItems) {
      const serialized = value.map((item) => JSON.stringify(item));
      if (new Set(serialized).size !== serialized.length) addError(errors, "ARRAY_ITEMS_NOT_UNIQUE", path, "Array items must be unique.");
    }
    if (definition.items) value.forEach((item, index) => validateSchema(item, definition.items, root, `${path}/${index}`, errors));
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const key of definition.required ?? []) {
      if (!Object.hasOwn(value, key)) addError(errors, "REQUIRED_PROPERTY_MISSING", `${path}/${escapePointer(key)}`, `Required property is missing: ${key}.`);
    }
    if (definition.propertyNames?.pattern) {
      const pattern = new RegExp(definition.propertyNames.pattern);
      for (const key of Object.keys(value)) {
        if (!pattern.test(key)) addError(errors, "PROPERTY_NAME_INVALID", `${path}/${escapePointer(key)}`, `Property name is invalid: ${key}.`);
      }
    }
    for (const [key, child] of Object.entries(value)) {
      const childPath = `${path}/${escapePointer(key)}`;
      if (definition.properties && Object.hasOwn(definition.properties, key)) {
        validateSchema(child, definition.properties[key], root, childPath, errors);
      } else if (definition.additionalProperties === false) {
        addError(errors, "ADDITIONAL_PROPERTY", childPath, `Unexpected property: ${key}.`);
      } else if (definition.additionalProperties && typeof definition.additionalProperties === "object") {
        validateSchema(child, definition.additionalProperties, root, childPath, errors);
      }
    }
  }
  for (const clause of definition.allOf ?? []) validateSchema(value, clause, root, path, errors);
  if (definition.if) {
    const conditionErrors = [];
    validateSchema(value, definition.if, root, path, conditionErrors);
    if (conditionErrors.length === 0 && definition.then) validateSchema(value, definition.then, root, path, errors);
  }
}

function validateReferences(artifact, errors) {
  const ids = new Set();
  const surfaces = new Map();
  const actions = new Map();
  const registerId = (id, path, kind) => {
    if (typeof id !== "string" || !ID_PATTERN.test(id)) {
      addError(errors, "INVALID_ID", path, `${kind} ID must be kebab-case and start with a lowercase letter.`);
      return;
    }
    if (ids.has(id)) addError(errors, "DUPLICATE_ID", path, `ID is already used elsewhere in this artifact: ${id}.`);
    ids.add(id);
  };
  const visitElements = (elements, surfaceId, path) => {
    if (!Array.isArray(elements)) return;
    elements.forEach((element, index) => {
      const elementPath = `${path}/${index}`;
      if (!element || typeof element !== "object" || Array.isArray(element)) return;
      registerId(element.id, `${elementPath}/id`, "Element");
      if (element.kind === "action") actions.set(element.id, { surfaceId, action: element.action });
      if (Array.isArray(element.children)) visitElements(element.children, surfaceId, `${elementPath}/children`);
      if (Array.isArray(element.item_template)) visitElements(element.item_template, surfaceId, `${elementPath}/item_template`);
    });
  };

  if (!artifact || typeof artifact !== "object" || Array.isArray(artifact)) return;
  if (Array.isArray(artifact.surfaces)) artifact.surfaces.forEach((surface, surfaceIndex) => {
    const surfacePath = `/surfaces/${surfaceIndex}`;
    if (!surface || typeof surface !== "object" || Array.isArray(surface)) return;
    registerId(surface.id, `${surfacePath}/id`, "Surface");
    const stateIds = new Set();
    if (Array.isArray(surface.states)) surface.states.forEach((state, stateIndex) => {
      registerId(state?.id, `${surfacePath}/states/${stateIndex}/id`, "Presentation state");
      if (typeof state?.id === "string") stateIds.add(state.id);
    });
    if (Array.isArray(surface.regions)) surface.regions.forEach((region, regionIndex) => {
      const regionPath = `${surfacePath}/regions/${regionIndex}`;
      registerId(region?.id, `${regionPath}/id`, "Region");
      visitElements(region?.elements, surface.id, `${regionPath}/elements`);
    });
    surfaces.set(surface.id, stateIds);
  });

  if (Array.isArray(artifact.flows)) artifact.flows.forEach((flow, flowIndex) => {
    const flowPath = `/flows/${flowIndex}`;
    if (!flow || typeof flow !== "object" || Array.isArray(flow)) return;
    registerId(flow.id, `${flowPath}/id`, "Flow");

    const states = new Map();
    const stateSurfaces = new Map();
    if (Array.isArray(flow.states)) flow.states.forEach((state, stateIndex) => {
      const statePath = `${flowPath}/states/${stateIndex}`;
      if (!state || typeof state !== "object" || Array.isArray(state)) return;
      registerId(state.id, `${statePath}/id`, "Experience state");
      states.set(state.id, state);
      const presentedSurfaces = new Set();
      if (Array.isArray(state.presentation)) state.presentation.forEach((presentation, presentationIndex) => {
        const presentationPath = `${statePath}/presentation/${presentationIndex}`;
        const surfaceStates = surfaces.get(presentation?.surface_id);
        if (!surfaceStates) {
          addError(errors, "UNKNOWN_PRESENTATION_SURFACE", `${presentationPath}/surface_id`, `Presentation references an unknown surface: ${presentation?.surface_id}.`);
        } else if (!surfaceStates.has(presentation.presentation_state_id)) {
          addError(errors, "UNKNOWN_PRESENTATION_STATE", `${presentationPath}/presentation_state_id`, `Presentation state does not belong to surface ${presentation.surface_id}: ${presentation.presentation_state_id}.`);
        }
        if (typeof presentation?.surface_id === "string") presentedSurfaces.add(presentation.surface_id);
      });
      stateSurfaces.set(state.id, presentedSurfaces);
    });

    if (!states.has(flow.initial_state_id)) {
      addError(errors, "UNKNOWN_INITIAL_EXPERIENCE_STATE", `${flowPath}/initial_state_id`, `Flow references an unknown initial experience state: ${flow.initial_state_id}.`);
    }

    const signals = new Set();
    if (Array.isArray(flow.signals)) flow.signals.forEach((signal, signalIndex) => {
      registerId(signal?.id, `${flowPath}/signals/${signalIndex}/id`, "Signal");
      if (typeof signal?.id === "string") signals.add(signal.id);
    });

    const adjacency = new Map([...states.keys()].map((stateId) => [stateId, []]));
    const transitionKeys = new Set();
    if (Array.isArray(flow.transitions)) flow.transitions.forEach((transition, transitionIndex) => {
      const path = `${flowPath}/transitions/${transitionIndex}`;
      if (!transition || typeof transition !== "object" || Array.isArray(transition)) return;
      registerId(transition.id, `${path}/id`, "Transition");

      const sourceExists = states.has(transition.from_state_id);
      const targetExists = states.has(transition.to_state_id);
      if (!sourceExists) addError(errors, "UNKNOWN_SOURCE_EXPERIENCE_STATE", `${path}/from_state_id`, `Transition references an unknown source state: ${transition.from_state_id}.`);
      if (!targetExists) addError(errors, "UNKNOWN_TARGET_EXPERIENCE_STATE", `${path}/to_state_id`, `Transition references an unknown target state: ${transition.to_state_id}.`);
      if (sourceExists && targetExists) adjacency.get(transition.from_state_id).push(transition.to_state_id);

      const trigger = transition.trigger;
      if (!trigger || typeof trigger !== "object" || Array.isArray(trigger)) return;
      let referenceId;
      if (trigger.type === "action") {
        referenceId = trigger.action_id;
        if (Object.hasOwn(trigger, "signal_id")) {
          addError(errors, "INVALID_TRIGGER_REFERENCE", `${path}/trigger/signal_id`, "An action trigger cannot declare signal_id.");
        }
        const action = actions.get(trigger.action_id);
        if (!action) {
          addError(errors, "UNKNOWN_ACTION", `${path}/trigger/action_id`, `Transition references an unknown action: ${trigger.action_id}.`);
        } else if (sourceExists && !stateSurfaces.get(transition.from_state_id)?.has(action.surfaceId)) {
          addError(errors, "ACTION_NOT_PRESENTED_IN_SOURCE_STATE", `${path}/trigger/action_id`, "Transition action must belong to a surface presented by its source experience state.");
        }
      } else if (trigger.type === "signal") {
        referenceId = trigger.signal_id;
        if (Object.hasOwn(trigger, "action_id")) {
          addError(errors, "INVALID_TRIGGER_REFERENCE", `${path}/trigger/action_id`, "A signal trigger cannot declare action_id.");
        }
        if (!signals.has(trigger.signal_id)) {
          addError(errors, "UNKNOWN_SIGNAL", `${path}/trigger/signal_id`, `Transition references an undeclared signal: ${trigger.signal_id}.`);
        }
      }

      if (trigger.type === "action" || trigger.type === "signal") {
        const key = `${transition.from_state_id}\\u0000${trigger.type}\\u0000${referenceId}`;
        if (transitionKeys.has(key)) {
          addError(errors, "AMBIGUOUS_TRANSITION", `${path}/trigger`, "Only one transition may exist for the same source state and trigger.");
        }
        transitionKeys.add(key);
      }
    });

    if (states.has(flow.initial_state_id)) {
      const reachable = new Set([flow.initial_state_id]);
      const pending = [flow.initial_state_id];
      while (pending.length) {
        const current = pending.shift();
        for (const target of adjacency.get(current) ?? []) {
          if (!reachable.has(target)) {
            reachable.add(target);
            pending.push(target);
          }
        }
      }
      for (const stateId of states.keys()) {
        if (!reachable.has(stateId)) {
          const stateIndex = flow.states.findIndex((state) => state?.id === stateId);
          addError(errors, "UNREACHABLE_EXPERIENCE_STATE", `${flowPath}/states/${stateIndex}/id`, `Experience state is not reachable from the initial state: ${stateId}.`);
        }
      }
    }
  });
}

/** Parse a JSON string or safely copy an already parsed artifact. */
export function readExperienceArtifact(source) {
  let value;
  try {
    value = typeof source === "string" ? JSON.parse(source) : JSON.parse(JSON.stringify(source));
  } catch (error) {
    throw new ExperienceArtifactParseError("Experience Artifact must be valid JSON.", { cause: error });
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ExperienceArtifactParseError("Experience Artifact root must be a JSON object.");
  }
  return value;
}

/** Validate an Experience Artifact against its JSON Schema and cross-reference rules. */
export function validateExperienceArtifact(artifact, schema) {
  const errors = [];
  if (!schema || typeof schema !== "object") {
    addError(errors, "SCHEMA_REQUIRED", "", "A JSON Schema must be supplied to validate an Experience Artifact.");
    return { valid: false, errors };
  }
  validateSchema(artifact, schema, schema, "", errors);
  validateReferences(artifact, errors);
  return { valid: errors.length === 0, errors };
}

/**
 * Resolve one declared transition without executing actions or changing application state.
 * A missing transition is explicitly reported as unhandled; ambiguous input is never guessed.
 */
export function resolveTransition({ flow, currentStateId, trigger } = {}) {
  if (!flow || !Array.isArray(flow.states) || !flow.states.some((state) => state?.id === currentStateId)) {
    return { status: "invalid_state", current_state_id: currentStateId };
  }
  if (!trigger || !["action", "signal"].includes(trigger.type)) {
    return { status: "unhandled", current_state_id: currentStateId, trigger };
  }
  const referenceId = trigger.type === "action" ? trigger.action_id : trigger.signal_id;
  if (typeof referenceId !== "string" || !referenceId) {
    return { status: "unhandled", current_state_id: currentStateId, trigger };
  }
  const matches = (flow.transitions ?? []).filter((transition) =>
    transition?.from_state_id === currentStateId
    && transition.trigger?.type === trigger.type
    && (trigger.type === "action"
      ? transition.trigger.action_id === referenceId
      : transition.trigger.signal_id === referenceId)
  );
  if (matches.length === 0) return { status: "unhandled", current_state_id: currentStateId, trigger };
  if (matches.length > 1) {
    return { status: "ambiguous", current_state_id: currentStateId, transition_ids: matches.map((item) => item.id) };
  }
  return {
    status: "matched",
    transition_id: matches[0].id,
    next_state_id: matches[0].to_state_id
  };
}

/** Return the action IDs that have an outgoing transition from the given experience state. */
export function getAvailableActions(flow, currentStateId) {
  if (!flow || !Array.isArray(flow.states) || !flow.states.some((state) => state?.id === currentStateId)) return [];
  return [...new Set((flow.transitions ?? [])
    .filter((transition) => transition?.from_state_id === currentStateId && transition.trigger?.type === "action")
    .map((transition) => transition.trigger.action_id)
    .filter((actionId) => typeof actionId === "string"))].sort();
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]));
}

/** Return a stable, non-mutating representation; arrays retain their authored order. */
export function normalizeExperienceArtifact(artifact) {
  return sortKeys(readExperienceArtifact(artifact));
}


const VISUAL_CONVENTION_KEYS = new Set(["density", "emphasis", "token_refs"]);

/** Validate an optional project-level conventions document against its versioned schema. */
export function validateProjectConventions(conventions, schema) {
  const errors = [];
  if (!schema || typeof schema !== "object") {
    addError(errors, "SCHEMA_REQUIRED", "", "A JSON Schema must be supplied to validate project conventions.");
    return { valid: false, errors };
  }
  validateSchema(conventions, schema, schema, "", errors);
  return { valid: errors.length === 0, errors };
}

function applyVisualLayer(result, sources, visual, source) {
  if (visual === undefined) return;
  if (!visual || typeof visual !== "object" || Array.isArray(visual)) {
    throw new TypeError(`${source} visual conventions must be an object.`);
  }
  for (const key of Object.keys(visual)) {
    if (!VISUAL_CONVENTION_KEYS.has(key)) {
      throw new TypeError(`Unsupported visual convention: ${key}.`);
    }
    const value = visual[key];
    if (key === "density" && !["comfortable", "compact", "spacious"].includes(value)) {
      throw new TypeError(`${source} density must be comfortable, compact or spacious.`);
    }
    if (key === "emphasis" && !["primary", "secondary", "subtle"].includes(value)) {
      throw new TypeError(`${source} emphasis must be primary, secondary or subtle.`);
    }
    if (key === "token_refs" && (!Array.isArray(value)
      || value.some((item) => typeof item !== "string" || item.length === 0)
      || new Set(value).size !== value.length)) {
      throw new TypeError(`${source} token_refs must be an array of unique non-empty strings.`);
    }
    result[key] = Array.isArray(value) ? [...value] : value;
    sources[key] = source;
  }
}

/**
 * Resolve the supported visual conventions for one surface.
 * Precedence is fixed: Noctilux defaults < project conventions < experience surface.
 * Arrays replace rather than concatenate. Target-specific styling is intentionally
 * excluded because a target may materialize, but must not redefine, Noctilux identity.
 */
export function resolveSurfaceVisual({ surface, projectConventions } = {}) {
  if (!surface || typeof surface !== "object" || Array.isArray(surface)) {
    throw new TypeError("A surface object is required to resolve visual conventions.");
  }
  if (projectConventions !== undefined
    && (!projectConventions || typeof projectConventions !== "object"
      || Array.isArray(projectConventions) || projectConventions.schema_version !== "1.0.0")) {
    throw new TypeError("Project conventions must be a validated v1.0.0 document.");
  }
  const visual = { density: "comfortable" };
  const sources = { density: "noctilux" };
  applyVisualLayer(visual, sources, projectConventions?.visual, "project");
  applyVisualLayer(visual, sources, surface.visual, "experience");
  return { visual, sources };
}

/** Resolve visual conventions for every surface in an Experience Artifact. */
export function resolveExperienceVisuals({ artifact, projectConventions } = {}) {
  if (!artifact || typeof artifact !== "object" || !Array.isArray(artifact.surfaces)) {
    throw new TypeError("An Experience Artifact with a surfaces array is required.");
  }
  return Object.fromEntries(artifact.surfaces.map((surface) => [
    surface.id,
    resolveSurfaceVisual({ surface, projectConventions })
  ]));
}
