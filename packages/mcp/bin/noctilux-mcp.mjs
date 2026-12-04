#!/usr/bin/env node
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createNoctiluxMcpServer } from "../src/server.js";

serveStdio(() => createNoctiluxMcpServer());
