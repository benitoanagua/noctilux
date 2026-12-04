#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  normalizeExperienceArtifact,
  readExperienceArtifact,
  resolveExperienceVisuals,
  validateExperienceArtifact,
  validateProjectConventions
} from "../src/experience/index.js";
import { translateDesignToExperience } from "../src/design/index.js";
import { generateExperienceScaffold } from "../src/codegen/index.js";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const experienceSchema = JSON.parse(fs.readFileSync(path.join(packageRoot, "src/contracts/experience.schema.json"), "utf8"));
const conventionsSchema = JSON.parse(fs.readFileSync(path.join(packageRoot, "src/contracts/project-conventions.schema.json"), "utf8"));
const designSchema = JSON.parse(fs.readFileSync(path.join(packageRoot, "src/contracts/design-source.schema.json"), "utf8"));

const usage = `Noctilux CLI

Usage:
  noctilux init [directory] [--force]
  noctilux validate <experience.json> [--project-conventions <file>]
  noctilux normalize <experience.json> [--output <file>]
  noctilux resolve-visual <experience.json> [--project-conventions <file>]
  noctilux translate-design <design-source.json> [--output <experience.json>] [--force]
  noctilux generate <experience.json> --target <flutter-desktop|compose-android|uno-wasm> --output <directory> [--flow <id>] [--state <id>] [--force]
  noctilux --help

Commands:
  init            Create a starter Experience Artifact and project conventions file.
  validate        Validate an Experience Artifact and optional project conventions.
  normalize       Validate and print a deterministic, non-mutating normalized artifact.
  resolve-visual  Resolve per-surface visual conventions and report their provenance.
  translate-design Translate Design Source v1.0.0 into Experience Artifact v0.2.0.
  generate        Generate framework integration scaffolding without business logic.

Validation errors are written to stderr and return exit code 1.
`;

function optionValue(args, name) {
  const index = args.indexOf(name);
  if (index === -1) return undefined;
  if (!args[index + 1] || args[index + 1].startsWith("--")) {
    throw new Error(`Option ${name} requires a value.`);
  }
  return args[index + 1];
}

function positionalArgs(args) {
  const values = [];
  for (let index = 0; index < args.length; index += 1) {
    if (["--project-conventions", "--output", "--target", "--flow", "--state"].includes(args[index])) {
      index += 1;
      continue;
    }
    if (!args[index].startsWith("--")) values.push(args[index]);
  }
  return values;
}

function readJson(file, label) {
  const absolute = path.resolve(process.cwd(), file);
  try {
    return JSON.parse(fs.readFileSync(absolute, "utf8"));
  } catch (error) {
    throw new Error(`Cannot read ${label} at ${absolute}: ${error.message}`);
  }
}

function printErrors(label, errors) {
  console.error(`${label} is invalid:`);
  for (const error of errors) {
    console.error(`- [${error.code}] ${error.path || "/"}: ${error.message}`);
  }
}

function validateArtifactFile(file) {
  const artifact = readExperienceArtifact(readJson(file, "Experience Artifact"));
  const result = validateExperienceArtifact(artifact, experienceSchema);
  if (!result.valid) {
    printErrors("Experience Artifact", result.errors);
    return null;
  }
  return artifact;
}

function readAndValidateProjectConventions(file) {
  if (!file) return undefined;
  const conventions = readJson(file, "project conventions");
  const result = validateProjectConventions(conventions, conventionsSchema);
  if (!result.valid) {
    printErrors("Project conventions", result.errors);
    return null;
  }
  return conventions;
}

function translateDesignFile(file) {
  const design = readJson(file, "Design Source");
  const result = translateDesignToExperience(design, { designSchema, experienceSchema });
  if (!result.valid) {
    printErrors("Design Source / translation", result.errors);
    for (const item of result.diagnostics) {
      console.error(`- [${item.code}] ${item.path || "/"}: ${item.message}`);
    }
    return null;
  }
  return result.artifact;
}

function translateDesignCommand(input, args) {
  const artifact = translateDesignFile(input);
  if (!artifact) {
    process.exitCode = 1;
    return;
  }
  const serialized = `${JSON.stringify(artifact, null, 2)}\n`;
  const output = optionValue(args, "--output");
  if (output) {
    const destination = path.resolve(process.cwd(), output);
    if (fs.existsSync(destination) && !args.includes("--force")) {
      throw new Error(`Refusing to overwrite existing file: ${destination}. Use --force to replace it.`);
    }
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, serialized, "utf8");
    console.log(`✔ Experience Artifact written to ${destination}`);
  } else {
    process.stdout.write(serialized);
  }
}

function generateCommand(input, args) {
  const artifact = validateArtifactFile(input);
  if (!artifact) {
    process.exitCode = 1;
    return;
  }
  const target = optionValue(args, "--target");
  const output = optionValue(args, "--output");
  if (!target) throw new Error("Command generate requires --target.");
  if (!output) throw new Error("Command generate requires --output <directory>.");
  const result = generateExperienceScaffold({
    artifact,
    target,
    flowId: optionValue(args, "--flow"),
    currentStateId: optionValue(args, "--state")
  });
  if (!result.valid) {
    printErrors("Scaffold generation", result.errors);
    process.exitCode = 1;
    return;
  }
  const destination = path.resolve(process.cwd(), output);
  const existing = result.files
    .map((file) => path.join(destination, file.path))
    .filter((file) => fs.existsSync(file));
  if (existing.length && !args.includes("--force")) {
    throw new Error(`Refusing to overwrite existing file(s): ${existing.join(", ")}. Use --force to replace them.`);
  }
  fs.mkdirSync(destination, { recursive: true });
  for (const file of result.files) {
    const targetPath = path.join(destination, file.path);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, file.content, "utf8");
  }
  console.log(`✔ ${target} scaffold generated in ${destination}`);
  for (const file of result.files) console.log(`  - ${file.path}`);
  for (const diagnostic of result.diagnostics) console.log(`  ! ${diagnostic.code}: ${diagnostic.message}`);
}

function initProject(args) {
  const force = args.includes("--force");
  const directoryArg = args.find((item) => !item.startsWith("--"));
  const destination = path.resolve(process.cwd(), directoryArg ?? ".");
  const files = [
    ["experience.json", "experience.json"],
    ["noctilux.conventions.json", "noctilux.conventions.json"]
  ];
  const existing = files
    .map(([name]) => path.join(destination, name))
    .filter((file) => fs.existsSync(file));
  if (existing.length && !force) {
    throw new Error(`Refusing to overwrite existing file(s): ${existing.join(", ")}. Use --force to replace them.`);
  }
  fs.mkdirSync(destination, { recursive: true });
  for (const [template, filename] of files) {
    fs.copyFileSync(
      path.join(packageRoot, "templates", template),
      path.join(destination, filename)
    );
  }
  console.log(`✔ Noctilux starter created in ${destination}`);
  console.log("  - experience.json");
  console.log("  - noctilux.conventions.json");
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "--help" || command === "-h" || command === "help") {
    console.log(usage);
    return;
  }

  if (command === "init") {
    initProject(args);
    return;
  }

  const input = positionalArgs(args)[0];
  if (!input) throw new Error(`Command ${command} requires an input file.\n\n${usage}`);

  if (command === "translate-design") {
    translateDesignCommand(input, args);
    return;
  }

  if (command === "generate") {
    generateCommand(input, args);
    return;
  }

  if (command === "validate") {
    const artifact = validateArtifactFile(input);
    if (!artifact) {
      process.exitCode = 1;
      return;
    }
    const conventionsPath = optionValue(args, "--project-conventions");
    const conventions = readAndValidateProjectConventions(conventionsPath);
    if (conventionsPath && !conventions) {
      process.exitCode = 1;
      return;
    }
    console.log(`✔ Experience Artifact valid: ${artifact.id} (schema v${artifact.schema_version})`);
    if (conventions) console.log("✔ Project conventions valid (schema v1.0.0)");
    return;
  }

  if (command === "normalize") {
    const artifact = validateArtifactFile(input);
    if (!artifact) {
      process.exitCode = 1;
      return;
    }
    const output = optionValue(args, "--output");
    const serialized = `${JSON.stringify(normalizeExperienceArtifact(artifact), null, 2)}\n`;
    if (output) {
      fs.writeFileSync(path.resolve(process.cwd(), output), serialized, "utf8");
      console.log(`✔ Normalized artifact written to ${path.resolve(process.cwd(), output)}`);
    } else {
      process.stdout.write(serialized);
    }
    return;
  }

  if (command === "resolve-visual") {
    const artifact = validateArtifactFile(input);
    if (!artifact) {
      process.exitCode = 1;
      return;
    }
    const conventionsPath = optionValue(args, "--project-conventions");
    const conventions = readAndValidateProjectConventions(conventionsPath);
    if (conventionsPath && !conventions) {
      process.exitCode = 1;
      return;
    }
    const resolved = resolveExperienceVisuals({ artifact, projectConventions: conventions });
    process.stdout.write(`${JSON.stringify(resolved, null, 2)}\n`);
    return;
  }

  throw new Error(`Unknown command: ${command}.\n\n${usage}`);
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
