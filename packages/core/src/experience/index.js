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
      registerId(state?.id, `${surfacePath}/states/${stateIndex}/id`, "State");
      if (typeof state?.id === "string") stateIds.add(state.id);
    });
    if (Array.isArray(surface.regions)) surface.regions.forEach((region, regionIndex) => {
      const regionPath = `${surfacePath}/regions/${regionIndex}`;
      registerId(region?.id, `${regionPath}/id`, "Region");
      visitElements(region?.elements, surface.id, `${regionPath}/elements`);
    });
    surfaces.set(surface.id, stateIds);
  });

  for (const [actionId, entry] of actions) {
    const target = entry.action?.target_surface_id;
    if (target && !surfaces.has(target)) {
      addError(errors, "UNKNOWN_ACTION_TARGET", `/actions/${escapePointer(actionId)}/target_surface_id`, `Action targets an unknown surface: ${target}.`);
    }
  }

  if (Array.isArray(artifact.flows)) artifact.flows.forEach((flow, flowIndex) => {
    const flowPath = `/flows/${flowIndex}`;
    if (!flow || typeof flow !== "object" || Array.isArray(flow)) return;
    registerId(flow.id, `${flowPath}/id`, "Flow");
    if (!surfaces.has(flow.initial_surface_id)) {
      addError(errors, "UNKNOWN_INITIAL_SURFACE", `${flowPath}/initial_surface_id`, `Flow references an unknown initial surface: ${flow.initial_surface_id}.`);
    }
    if (Array.isArray(flow.transitions)) flow.transitions.forEach((transition, transitionIndex) => {
      const path = `${flowPath}/transitions/${transitionIndex}`;
      if (!transition || typeof transition !== "object" || Array.isArray(transition)) return;
      registerId(transition.id, `${path}/id`, "Transition");
      const source = surfaces.has(transition.from_surface_id);
      if (!source) addError(errors, "UNKNOWN_SOURCE_SURFACE", `${path}/from_surface_id`, `Transition references an unknown source surface: ${transition.from_surface_id}.`);
      const action = actions.get(transition.action_id);
      if (!action) addError(errors, "UNKNOWN_ACTION", `${path}/action_id`, `Transition references an unknown action: ${transition.action_id}.`);
      else if (action.surfaceId !== transition.from_surface_id) {
        addError(errors, "ACTION_SOURCE_MISMATCH", `${path}/action_id`, "Transition action must belong to its source surface.");
      }
      if (transition.to_surface_id && !surfaces.has(transition.to_surface_id)) {
        addError(errors, "UNKNOWN_TARGET_SURFACE", `${path}/to_surface_id`, `Transition references an unknown target surface: ${transition.to_surface_id}.`);
      }
      if (transition.result_state_id) {
        const targetSurface = transition.to_surface_id ?? transition.from_surface_id;
        if (!surfaces.get(targetSurface)?.has(transition.result_state_id)) {
          addError(errors, "STATE_SURFACE_MISMATCH", `${path}/result_state_id`, "Transition result state must belong to its target surface.");
        }
      }
    });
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

/** Validate the artifact against the supplied v0.1.0 JSON Schema and its cross-references. */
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

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]));
}

/** Return a stable, non-mutating representation; arrays retain their authored order. */
export function normalizeExperienceArtifact(artifact) {
  return sortKeys(readExperienceArtifact(artifact));
}
