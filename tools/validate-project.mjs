import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const rootPath = fileURLToPath(root);
const required = [
  "behavior_packs/project_earth/manifest.json",
  "behavior_packs/project_earth/scripts/main.js",
  "behavior_packs/project_earth/scripts/systems/world-state.js",
  "behavior_packs/project_earth/scripts/systems/civilisation-styles.js",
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
  const serverDependency = bp.dependencies?.find((d) => d.module_name === "@minecraft/server");
  if (serverDependency?.version !== "2.12.0") {
    errors.push("Behavior Pack must pin the stable @minecraft/server 2.12.0 dependency.");
  }
  const resourceDependency = bp.dependencies?.find((d) => d.uuid);
  if (rp && resourceDependency?.uuid !== rp.header?.uuid) {
    errors.push("Behavior Pack Resource Pack dependency UUID does not match the Resource Pack header UUID.");
  }
  if (rp && JSON.stringify(resourceDependency?.version) !== JSON.stringify(rp.header?.version)) {
    errors.push("Behavior Pack Resource Pack dependency version does not match the Resource Pack header version.");
  }
  const moduleUuids = [...(bp.modules ?? []).map((m) => m.uuid), bp.header?.uuid];
  if (new Set(moduleUuids).size !== moduleUuids.length) errors.push("Behavior Pack contains duplicate UUIDs.");
}
if (rp) {
  if (!rp.modules?.some((m) => m.type === "resources")) errors.push("Resource Pack module is missing.");
  const moduleUuids = [...(rp.modules ?? []).map((m) => m.uuid), rp.header?.uuid];
  if (new Set(moduleUuids).size !== moduleUuids.length) errors.push("Resource Pack contains duplicate UUIDs.");
}
if (bp && rp && JSON.stringify(bp.header?.version) !== JSON.stringify(rp.header?.version)) {
  errors.push("Behavior Pack and Resource Pack versions must match.");
}
if (bp && rp && JSON.stringify(bp.header?.min_engine_version) !== JSON.stringify(rp.header?.min_engine_version)) {
  errors.push("Behavior Pack and Resource Pack minimum engine versions must match.");
}
if (pkg?.scripts?.validate !== "node tools/validate-project.mjs") warnings.push("Unexpected validation script.");

const jsonFiles = [];
const jsFiles = [];
async function walk(dir) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith(".json")) jsonFiles.push(path);
    else if (entry.name.endsWith(".js")) jsFiles.push(path);
  }
}
await walk(join(rootPath, "behavior_packs"));
await walk(join(rootPath, "resource_packs"));

for (const path of jsonFiles) {
  try { JSON.parse(await readFile(path, "utf8")); }
  catch (error) { errors.push(path + ": invalid JSON - " + error.message); }
}
for (const path of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", path], { encoding: "utf8" });
  if (result.status !== 0) errors.push(path + ": JavaScript syntax check failed: " + (result.stderr || result.stdout).trim());
}

for (const warning of warnings) console.warn("WARN: " + warning);
if (errors.length) {
  for (const error of errors) console.error("FAIL: " + error);
  process.exitCode = 1;
} else {
  console.log("PASS: " + jsonFiles.length + " pack JSON file(s) and " + jsFiles.length + " JavaScript file(s) checked.");
  console.log("PASS: Pack UUID, version, dependency and engine-version relationships are consistent.");
  console.log("NOTE: Static checks and Node tests do not prove Minecraft runtime or Android compatibility.");
}
