import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { createNoctiluxMcpServer } from "../src/server.js";

const root = process.cwd();
const artifact = JSON.parse(fs.readFileSync(path.resolve(root, "../../examples/experience/product-management.json"), "utf8"));
const projectConventions = JSON.parse(fs.readFileSync(path.resolve(root, "../../examples/project/noctilux.conventions.json"), "utf8"));

const handler = createMcpHandler(createNoctiluxMcpServer);
const transport = new StreamableHTTPClientTransport(new URL("http://test.local/mcp"), {
  fetch: (url, init) => handler.fetch(new Request(url, init))
});
const client = new Client(
  { name: "noctilux-mcp-tests", version: "1.0.0" },
  { versionNegotiation: { mode: "auto" } }
);

try {
  await client.connect(transport);
  const listed = await client.listTools();
  const toolNames = listed.tools.map((tool) => tool.name).sort();
  assert.deepEqual(toolNames, [
    "normalize_experience",
    "resolve_visual_conventions",
    "validate_experience"
  ]);

  const validation = await client.callTool({
    name: "validate_experience",
    arguments: { artifact, project_conventions: projectConventions }
  });
  assert.notEqual(validation.isError, true);
  assert.equal(validation.structuredContent.data.valid, true);
  assert.equal(validation.structuredContent.data.artifact.valid, true);
  assert.equal(validation.structuredContent.data.project_conventions.valid, true);

  const invalid = await client.callTool({
    name: "validate_experience",
    arguments: { artifact: { id: "not-a-valid-artifact" } }
  });
  assert.equal(invalid.isError, true);
  assert.equal(invalid.structuredContent.data.valid, false);
  assert.ok(invalid.structuredContent.data.artifact.errors.length > 0);

  const normalized = await client.callTool({
    name: "normalize_experience",
    arguments: { artifact }
  });
  assert.notEqual(normalized.isError, true);
  assert.equal(normalized.structuredContent.data.artifact.id, "product-management");

  const resolved = await client.callTool({
    name: "resolve_visual_conventions",
    arguments: { artifact, project_conventions: projectConventions }
  });
  assert.notEqual(resolved.isError, true);
  assert.equal(resolved.structuredContent.data.surfaces["product-list"].visual.density, "comfortable");
  assert.equal(resolved.structuredContent.data.surfaces["product-list"].sources.density, "experience");
} finally {
  await client.close();
  await handler.close();
}

const stdioClient = new Client(
  { name: "noctilux-stdio-tests", version: "1.0.0" },
  { versionNegotiation: { mode: "auto" } }
);
const stdioTransport = new StdioClientTransport({
  command: process.execPath,
  args: [path.resolve(root, "bin/noctilux-mcp.mjs")]
});
try {
  await stdioClient.connect(stdioTransport);
  const listed = await stdioClient.listTools();
  assert.equal(listed.tools.length, 3, "stdio server exposes the same Core tools");
} finally {
  await stdioClient.close();
}

console.log("✔ MCP: tool discovery, Core validation, normalization, visual resolution and stdio transport");
