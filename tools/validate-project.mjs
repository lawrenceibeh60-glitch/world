import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const rootPath = fileURLToPath(root);
const required = [
  "behavior_packs/project_earth/manifest.json",
  "behavior_packs/project_earth/scripts/main.js",
  "behavior_packs/project_earth/scripts/systems/world-state.js",
  "behavior_packs/project_earth/scripts/systems/sovereign.js",
  "resource_packs/project_earth/manifest.json"
];
const errors = [];
const warnings = [];

async function readRequired(path) {
  try { return await readFile(new URL(path, root), "utf8"); }
  catch (error) { errors.push("Missing/unreadable " + path + ": " + error.message); return null; }
}
async function parseJson(path) {
  const content = await readRequired(path);
  if (content === null) return null;
  try { return JSON.parse(content); }
  catch (error) { errors.push(path + ": invalid JSON - " + error.message); return null; }
}

for (const path of required) await readRequired(path);
const bp = await parseJson("behavior_packs/project_earth/manifest.json");
const rp = await parseJson("resource_packs/project_earth/manifest.json");
const pkg = await parseJson("package.json");

if (bp) {
  if (bp.format_version !== 2) errors.push("Behavior Pack manifest format_version must be 2.");
  if (!bp.modules?.some((m) => m.type === "script" && m.entry === "scripts/main.js")) {
    errors.push("Behavior Pack script module or entry point is missing.");
  }
  if (!bp.dependencies?.some((d) => d.module_name === "@minecraft/server")) {
    errors.push("Behavior Pack is missing @minecraft/server dependency.");
  }
  const resourceDependency = bp.dependencies?.find((d) => d.uuid);
  if (rp && resourceDependency?.uuid !== rp.header?.uuid) {
    errors.push("Behavior Pack Resource Pack dependency UUID does not match the Resource Pack header UUID.");
  }
}
if (rp && !rp.modules?.some((m) => m.type === "resources")) errors.push("Resource Pack module is missing.");
if (pkg?.scripts?.validate !== "node tools/validate-project.mjs") warnings.push("Unexpected validation script.");

const jsonFiles = [];
async function walk(dir) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith(".json")) jsonFiles.push(path);
  }
}
await walk(join(rootPath, "behavior_packs"));
await walk(join(rootPath, "resource_packs"));

for (const path of jsonFiles) {
  try { JSON.parse(await readFile(path, "utf8")); }
  catch (error) { errors.push(path + ": invalid JSON - " + error.message); }
}

for (const warning of warnings) console.warn("WARN: " + warning);
if (errors.length) {
  for (const error of errors) console.error("FAIL: " + error);
  process.exitCode = 1;
} else {
  console.log("PASS: " + jsonFiles.length + " pack JSON file(s) parsed; required structure and manifest links are present.");
  console.log("NOTE: Static validation only. Minecraft runtime and Android installation are not tested.");
}
