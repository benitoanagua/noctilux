import {
  readExperienceArtifact,
  validateExperienceArtifact
} from "../experience/index.js";

const ELEMENT_TYPES = new Set(["group", "text", "input", "search", "select", "button", "image", "divider", "list"]);

function translateElement(element, path, diagnostics) {
  const type = element.type;
  if (!ELEMENT_TYPES.has(type)) {
    diagnostics.push({
      code: "DESIGN_ELEMENT_UNSUPPORTED",
      severity: "error",
      path,
      message: `Design element type is not supported: ${String(type)}.`
    });
    return null;
  }
  const base = { id: element.id, ...(element.label !== undefined ? { label: element.label } : {}),
    ...(element.description !== undefined ? { description: element.description } : {}),
    ...(element.visual !== undefined ? { visual: element.visual } : {}) };
  switch (type) {
    case "text":
      return { ...base, kind: "text" };
    case "group":
      return { ...base, kind: "group", children: (element.children ?? [])
        .map((child, index) => translateElement(child, `${path}/children/${index}`, diagnostics))
        .filter(Boolean) };
    case "input":
    case "search":
    case "select":
      return {
        ...base,
        kind: "field",
        field: {
          purpose: type === "search" ? "search" : type === "select" ? "selection" : "input",
          ...(element.placeholder !== undefined ? { placeholder: element.placeholder } : {}),
          ...(element.required !== undefined ? { required: element.required } : {})
        }
      };
    case "button":
      return {
        ...base,
        kind: "action",
        action: {
          intent: element.intent ?? element.label,
          outcome: element.outcome ?? "custom"
        }
      };
    case "image":
      return {
        ...base,
        kind: "media",
        media: {
          purpose: element.purpose,
          ...(element.alternative_text !== undefined ? { alternative_text: element.alternative_text } : {})
        }
      };
    case "divider":
      return { id: element.id, kind: "separator", ...(element.visual ? { visual: element.visual } : {}) };
    case "list":
      return {
        ...base,
        kind: "collection",
        item_template: (element.item_template ?? [])
          .map((child, index) => translateElement(child, `${path}/item_template/${index}`, diagnostics))
          .filter(Boolean)
      };
    default:
      return null;
  }
}

function translateRegion(region, screenId, path, diagnostics) {
  return {
    id: region.id,
    role: region.role,
    ...(region.layout ? { layout: region.layout } : {}),
    elements: (region.elements ?? [])
      .map((element, index) => translateElement(element, `${path}/elements/${index}`, diagnostics))
      .filter(Boolean)
  };
}

/**
 * Translate the normalized Noctilux Design Source v1.0.0 into the canonical
 * Experience Artifact v0.2.0. It does not import proprietary design-tool files.
 */
export function translateDesignToExperience(source, { designSchema, experienceSchema } = {}) {
  const diagnostics = [];
  let design;
  try {
    design = typeof source === "string" ? JSON.parse(source) : JSON.parse(JSON.stringify(source));
  } catch {
    return { valid: false, artifact: null, errors: [{ code: "DESIGN_SOURCE_PARSE_ERROR", path: "", message: "Design Source must be valid JSON." }], diagnostics };
  }
  if (!design || typeof design !== "object" || Array.isArray(design)) {
    return { valid: false, artifact: null, errors: [{ code: "DESIGN_SOURCE_INVALID", path: "", message: "Design Source root must be an object." }], diagnostics };
  }
  if (!designSchema || typeof designSchema !== "object") {
    return { valid: false, artifact: null, errors: [{ code: "DESIGN_SCHEMA_REQUIRED", path: "", message: "A Design Source JSON Schema is required." }], diagnostics };
  }
  const { validateProjectConventions: _unused } = {};
  // The Core schema validator is reused via Experience Artifact validation for the output.
  const designValidation = validateAgainstSchema(design, designSchema);
  if (!designValidation.valid) {
    return { valid: false, artifact: null, errors: designValidation.errors, diagnostics };
  }

  const screens = design.screens;
  const artifact = {
    schema_version: "0.2.0",
    id: design.id,
    name: design.name,
    ...(design.description ? { description: design.description } : {}),
    intent: design.intent,
    surfaces: screens.map((screen, screenIndex) => ({
      id: screen.id,
      name: screen.name,
      role: screen.role,
      regions: screen.regions.map((region, regionIndex) =>
        translateRegion(region, screen.id, `/screens/${screenIndex}/regions/${regionIndex}`, diagnostics)),
      states: screen.states,
      ...(screen.visual ? { visual: screen.visual } : {})
    })),
    flows: design.flows.map((flow) => ({
      id: flow.id,
      name: flow.name,
      goal: flow.goal,
      initial_state_id: flow.initial_state_id,
      states: flow.states.map((state) => ({
        id: state.id,
        ...(state.description ? { description: state.description } : {}),
        presentation: state.presentation.map((presentation) => ({
          surface_id: presentation.screen_id,
          presentation_state_id: presentation.screen_state_id
        }))
      })),
      signals: flow.signals,
      transitions: flow.transitions
    })),
    extensions: {
      "noctilux.design-source": {
        schema_version: "1.0.0",
        source_id: design.id
      }
    }
  };
  if (diagnostics.some((item) => item.severity === "error")) {
    return { valid: false, artifact: null, errors: [], diagnostics };
  }
  if (!experienceSchema || typeof experienceSchema !== "object") {
    return { valid: false, artifact: null, errors: [{ code: "EXPERIENCE_SCHEMA_REQUIRED", path: "", message: "An Experience Artifact JSON Schema is required." }], diagnostics };
  }
  const result = validateExperienceArtifact(artifact, experienceSchema);
  return {
    valid: result.valid,
    artifact: result.valid ? artifact : null,
    errors: result.errors,
    diagnostics
  };
}

// Kept local to avoid making the design translator depend on a third-party validator.
function validateAgainstSchema(value, schema) {
  const errors = [];
  const pointer = (path, key) => `${path}/${String(key).replace(/~/g, "~0").replace(/\\//g, "~1")}`;
  const resolve = (root, ref) => ref.startsWith("#/")
    ? ref.slice(2).split("/").reduce((node, part) => node?.[part.replace(/~1/g, "/").replace(/~0/g, "~")], root)
    : undefined;
  const visit = (current, definition, root, path) => {
    if (!definition || typeof definition !== "object") return;
    if (definition.$ref) {
      const target = resolve(root, definition.$ref);
      if (!target) errors.push({ code: "SCHEMA_REFERENCE_UNRESOLVED", path, message: `Cannot resolve ${definition.$ref}.` });
      else visit(current, target, root, path);
      return;
    }
    const matches = (item, type) => type === "object" ? !!item && typeof item === "object" && !Array.isArray(item)
      : type === "array" ? Array.isArray(item) : type === "integer" ? Number.isInteger(item)
      : type === "number" ? typeof item === "number" && Number.isFinite(item)
      : type === "null" ? item === null : typeof item === type;
    if (definition.type && !matches(current, definition.type)) {
      errors.push({ code: "TYPE_MISMATCH", path, message: `Expected ${definition.type}.` });
      return;
    }
    if (Object.hasOwn(definition, "const") && current !== definition.const) errors.push({ code: "CONST_MISMATCH", path, message: `Expected ${JSON.stringify(definition.const)}.` });
    if (definition.enum && !definition.enum.includes(current)) errors.push({ code: "ENUM_MISMATCH", path, message: `Expected one of: ${definition.enum.join(", ")}.` });
    if (typeof current === "string") {
      if (definition.minLength !== undefined && current.length < definition.minLength) errors.push({ code: "STRING_TOO_SHORT", path, message: `Must contain at least ${definition.minLength} characters.` });
      if (definition.pattern && !new RegExp(definition.pattern).test(current)) errors.push({ code: "PATTERN_MISMATCH", path, message: "String does not match its required pattern." });
    }
    if (Array.isArray(current)) {
      if (definition.minItems !== undefined && current.length < definition.minItems) errors.push({ code: "ARRAY_TOO_SHORT", path, message: `Must contain at least ${definition.minItems} items.` });
      if (definition.uniqueItems && new Set(current.map((item) => JSON.stringify(item))).size !== current.length) errors.push({ code: "ARRAY_ITEMS_NOT_UNIQUE", path, message: "Array items must be unique." });
      if (definition.items) current.forEach((item, index) => visit(item, definition.items, root, `${path}/${index}`));
    }
    if (current && typeof current === "object" && !Array.isArray(current)) {
      for (const key of definition.required ?? []) if (!Object.hasOwn(current, key)) errors.push({ code: "REQUIRED_PROPERTY_MISSING", path: pointer(path, key), message: `Required property is missing: ${key}.` });
      if (definition.propertyNames?.pattern) for (const key of Object.keys(current)) if (!new RegExp(definition.propertyNames.pattern).test(key)) errors.push({ code: "PROPERTY_NAME_INVALID", path: pointer(path, key), message: "Property name is invalid." });
      for (const [key, child] of Object.entries(current)) {
        const childPath = pointer(path, key);
        if (definition.properties && Object.hasOwn(definition.properties, key)) visit(child, definition.properties[key], root, childPath);
        else if (definition.additionalProperties === false) errors.push({ code: "ADDITIONAL_PROPERTY", path: childPath, message: `Unexpected property: ${key}.` });
        else if (definition.additionalProperties && typeof definition.additionalProperties === "object") visit(child, definition.additionalProperties, root, childPath);
      }
    }
    for (const clause of definition.allOf ?? []) visit(current, clause, root, path);
    if (definition.if) {
      const condition = validateAgainstSchema(current, definition.if);
      if (condition.valid && definition.then) visit(current, definition.then, root, path);
    }
  };
  visit(value, schema, schema, "");
  return { valid: errors.length === 0, errors };
}
