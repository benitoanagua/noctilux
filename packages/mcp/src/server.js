import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  normalizeExperienceArtifact,
  readExperienceArtifact,
  resolveExperienceVisuals,
  validateExperienceArtifact,
  validateProjectConventions
} from "noctilux/experience";
import experienceSchema from "noctilux/experience.schema" with { type: "json" };
import projectConventionsSchema from "noctilux/project-conventions.schema" with { type: "json" };

const artifactInput = z.record(z.string(), z.unknown())
  .describe("A Noctilux Experience Artifact v0.2.0 JSON object.");
const conventionsInput = z.record(z.string(), z.unknown())
  .describe("A Noctilux project conventions v1.0.0 JSON object.");

const outputSchema = z.object({
  data: z.record(z.string(), z.unknown())
});

function toolResult(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: { data },
    ...(isError ? { isError: true } : {})
  };
}

function validateInputs(artifactInputValue, projectConventions) {
  let artifact;
  try {
    artifact = readExperienceArtifact(artifactInputValue);
  } catch (error) {
    return {
      valid: false,
      artifact: {
        valid: false,
        errors: [{
          code: error.code ?? "EXPERIENCE_ARTIFACT_PARSE_ERROR",
          path: "",
          message: error.message
        }]
      },
      project_conventions: null
    };
  }

  const artifactResult = validateExperienceArtifact(artifact, experienceSchema);
  const projectResult = projectConventions === undefined
    ? null
    : validateProjectConventions(projectConventions, projectConventionsSchema);

  return {
    valid: artifactResult.valid && (projectResult === null || projectResult.valid),
    artifact: artifactResult,
    project_conventions: projectResult
  };
}

/** Create an MCP server whose tools are thin wrappers over the Core Experience API. */
export function createNoctiluxMcpServer() {
  const server = new McpServer({ name: "noctilux", version: "0.1.0" });

  server.registerTool(
    "validate_experience",
    {
      description: "Validate a Noctilux Experience Artifact and optional project conventions using the canonical Core contracts.",
      inputSchema: z.object({
        artifact: artifactInput,
        project_conventions: conventionsInput.optional()
      }),
      outputSchema
    },
    async ({ artifact, project_conventions }) => {
      const result = validateInputs(artifact, project_conventions);
      return toolResult(result, !result.valid);
    }
  );

  server.registerTool(
    "normalize_experience",
    {
      description: "Validate and deterministically normalize an Experience Artifact. Object keys are sorted recursively; array order is preserved.",
      inputSchema: z.object({ artifact: artifactInput }),
      outputSchema
    },
    async ({ artifact }) => {
      const validation = validateInputs(artifact);
      if (!validation.valid) return toolResult(validation, true);
      return toolResult({
        valid: true,
        artifact: normalizeExperienceArtifact(artifact)
      });
    }
  );

  server.registerTool(
    "resolve_visual_conventions",
    {
      description: "Validate an Experience Artifact and optional project conventions, then resolve visual values and provenance for every surface.",
      inputSchema: z.object({
        artifact: artifactInput,
        project_conventions: conventionsInput.optional()
      }),
      outputSchema
    },
    async ({ artifact, project_conventions }) => {
      const validation = validateInputs(artifact, project_conventions);
      if (!validation.valid) return toolResult(validation, true);
      const resolved = resolveExperienceVisuals({
        artifact: readExperienceArtifact(artifact),
        projectConventions: project_conventions
      });
      return toolResult({ valid: true, surfaces: resolved });
    }
  );

  return server;
}
