import fs from "node:fs";
import { transform } from "esbuild";

const source = fs.readFileSync("../../packages/react/src/index.tsx", "utf8");
await transform(source, { loader: "tsx", target: "es2022", format: "esm" });
console.log("✔ React adapter TSX syntax OK");
