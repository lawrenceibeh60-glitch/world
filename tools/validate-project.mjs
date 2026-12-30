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
  "behavior_packs/project_earth/scripts/systems/property.js",
  "resource_packs/project_earth/manifest.json",
  "resource_packs/project_earth/textures/terrain_texture.json",
  "resource_packs/project_earth/texts/languages.json",
  "resource_packs/project_earth/texts/en_US.lang"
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
const terrain = await parseJson("resource_packs/project_earth/textures/terrain_texture.json");
const languages = await parseJson("resource_packs/project_earth/texts/languages.json");
const pkg = await parseJson("package.json");
if (bp) {
  if (bp.format_version !== 2) errors.push("Behavior Pack manifest format_version must be 2.");
  if (!bp.modules?.some((m) => m.type === "script" && m.entry === "scripts/main.js")) errors.push("Behavior Pack script module or entry point is missing.");
  const serverDependency = bp.dependencies?.find((d) => d.module_name === "@minecraft/server");
  if (serverDependency?.version !== "2.12.0") errors.push("Behavior Pack must pin stable @minecraft/server 2.12.0.");
  const resourceDependency = bp.dependencies?.find((d) => d.uuid);
  if (rp && resourceDependency?.uuid !== rp.header?.uuid) errors.push("Behavior Pack Resource Pack dependency UUID mismatch.");
  if (rp && JSON.stringify(resourceDependency?.version) !== JSON.stringify(rp.header?.version)) errors.push("Behavior Pack Resource Pack dependency version mismatch.");
  const moduleUuids = [...(bp.modules ?? []).map((m) => m.uuid), bp.header?.uuid];
  if (new Set(moduleUuids).size !== moduleUuids.length) errors.push("Behavior Pack contains duplicate UUIDs.");
}
if (rp) {
  if (!rp.modules?.some((m) => m.type === "resources")) errors.push("Resource Pack module is missing.");
  const moduleUuids = [...(rp.modules ?? []).map((m) => m.uuid), rp.header?.uuid];
  if (new Set(moduleUuids).size !== moduleUuids.length) errors.push("Resource Pack contains duplicate UUIDs.");
}
if (bp && rp && JSON.stringify(bp.header?.version) !== JSON.stringify(rp.header?.version)) errors.push("Behavior Pack and Resource Pack versions must match.");
if (bp && rp && JSON.stringify(bp.header?.min_engine_version) !== JSON.stringify(rp.header?.min_engine_version)) errors.push("Behavior Pack and Resource Pack minimum engine versions must match.");
if (pkg?.scripts?.validate !== "node tools/validate-project.mjs") warnings.push("Unexpected validation script.");
if (languages && !languages.includes("en_US")) errors.push("Resource pack languages.json must register en_US.");

const jsonFiles = [], jsFiles = [];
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
if (bp && terrain) {
  const blockDir = join(rootPath, "behavior_packs/project_earth/blocks");
  let blockFiles = [];
  try { blockFiles = (await readdir(blockDir)).filter((name) => name.endsWith(".json")); }
  catch { errors.push("Custom block definitions directory is missing."); }
  const identifiers = new Set(), usedTextures = new Set();
  const lang = await readRequired("resource_packs/project_earth/texts/en_US.lang");
  const requiredBase = ["future_panel","medieval_stone","floral_tile","classical_marble","coastal_timber","industrial_steel"];
  const foundBase = new Set();
  for (const name of blockFiles) {
    try {
      const doc = JSON.parse(await readFile(join(blockDir,name),"utf8"));
      const block = doc["minecraft:block"], id = block?.description?.identifier, components = block?.components;
      if (doc.format_version !== "1.21.80") errors.push(name + ": expected custom block format_version 1.21.80.");
      if (!/^earth:[a-z0-9_]+$/.test(id ?? "")) errors.push(name + ": invalid earth namespace identifier.");
      if (identifiers.has(id)) errors.push(name + ": duplicate block identifier " + id);
      identifiers.add(id);
      if (block?.description?.menu_category?.category !== "construction") errors.push(name + ": block must be visible in the construction creative category.");
      const geometry = components?.["minecraft:geometry"];
      const material = components?.["minecraft:material_instances"]?.["*"];
      if (!material?.texture) errors.push(name + ": missing wildcard material texture.");
      if (material?.render_method !== "opaque") errors.push(name + ": starter material must use opaque rendering.");
      if (!components?.["minecraft:item_visual"]?.geometry || !components?.["minecraft:item_visual"]?.material_instances) errors.push(name + ": missing item visual definition.");
      const texture = terrain.texture_data?.[material?.texture]?.textures;
      if (typeof texture !== "string") errors.push(name + ": texture key is missing from terrain_texture.json.");
      else {
        usedTextures.add(material.texture);
        try {
          const png = await readFile(join(rootPath,"resource_packs/project_earth",texture+".png"));
          if (png.subarray(0,8).toString("hex") !== "89504e470d0a1a0a") errors.push(name + ": texture is not a valid PNG.");
          else if (png.readUInt32BE(16) !== 64 || png.readUInt32BE(20) !== 64) errors.push(name + ": texture must be exactly 64 × 64 pixels.");
        } catch { errors.push(name + ": texture PNG not found at " + texture + ".png"); }
      }
      if (requiredBase.some((suffix) => id === "earth:"+suffix)) foundBase.add(id);
      if (geometry === "minecraft:geometry.full_block") {
        if (components?.["minecraft:item_visual"]?.geometry !== "minecraft:geometry.full_block") errors.push(name + ": full-block item visual geometry mismatch.");
      } else if (geometry === "geometry.pe_half_slab") {
        const trait = block?.description?.traits?.["minecraft:placement_position"];
        if (!trait?.enabled_states?.includes("minecraft:vertical_half")) errors.push(name + ": slab requires the vertical_half placement trait.");
        for (const key of ["minecraft:collision_box","minecraft:selection_box"]) {
          const box = components?.[key];
          if (box?.origin?.join(",") !== "-8,0,-8" || box?.size?.join(",") !== "16,8,16") errors.push(name + ": slab requires matching half-height " + key + ".");
        }
        if (components?.["minecraft:item_visual"]?.geometry !== geometry) errors.push(name + ": slab item visual geometry mismatch.");
        if (!block?.permutations?.some((p) => p.condition?.includes("minecraft:vertical_half") && p.components?.["minecraft:transformation"]?.translation?.join(",") === "0,0.5,0")) errors.push(name + ": top slab placement permutation is missing.");
      } else if (["geometry.pe_arch_column","geometry.pe_arch_beam","geometry.pe_arch_trim","geometry.pe_arch_pedestal"].includes(geometry)) {
        if (components?.["minecraft:item_visual"]?.geometry !== geometry) errors.push(name + ": architectural item visual geometry mismatch.");
        const modelName = ({ "geometry.pe_arch_column":"pe_arch_column.geo.json", "geometry.pe_arch_beam":"pe_arch_beam.geo.json", "geometry.pe_arch_trim":"pe_arch_trim.geo.json", "geometry.pe_arch_pedestal":"pe_arch_pedestal.geo.json" })[geometry];
        try {
          const model = JSON.parse(await readFile(join(rootPath,"resource_packs/project_earth/models/blocks",modelName),"utf8"));
          if (model["minecraft:geometry"]?.[0]?.description?.identifier !== geometry) errors.push(name + ": architectural geometry identifier mismatch.");
          const cubes = model["minecraft:geometry"]?.[0]?.bones?.[0]?.cubes;
          if (!Array.isArray(cubes) || cubes.length === 0) errors.push(name + ": architectural geometry has no cubes.");
        } catch (error) { errors.push(name + ": architectural geometry missing or invalid - " + error.message); }
      } else errors.push(name + ": unsupported geometry identifier " + geometry + ".");
      if (!lang?.split(/\r?\n/).some((line) => line.startsWith("tile." + id + ".name="))) errors.push(name + ": localized display name is missing.");
    } catch (error) { errors.push(name + ": custom block validation failed - " + error.message); }
  }
  for (const suffix of requiredBase) if (!foundBase.has("earth:"+suffix)) errors.push("Missing required starter block earth:"+suffix+".");
  if (usedTextures.size < 6) errors.push("The six civilisation material textures must all be referenced.");
  const geometryPath = join(rootPath,"resource_packs/project_earth/models/blocks/pe_half_slab.geo.json");
  try {
    const model = JSON.parse(await readFile(geometryPath,"utf8"));
    if (model["minecraft:geometry"]?.[0]?.description?.identifier !== "geometry.pe_half_slab") errors.push("Half-slab geometry identifier mismatch.");
    const cube = model["minecraft:geometry"]?.[0]?.bones?.[0]?.cubes?.[0];
    if (cube?.origin?.join(",") !== "-8,0,-8" || cube?.size?.join(",") !== "16,8,16") errors.push("Half-slab model must be a half-height 16×8×16 cube.");
  } catch (error) { errors.push("Half-slab geometry model missing or invalid: " + error.message); }
}
for (const warning of warnings) console.warn("WARN: " + warning);
if (errors.length) {
  for (const error of errors) console.error("FAIL: " + error);
  process.exitCode = 1;
} else {
  console.log("PASS: " + jsonFiles.length + " pack JSON file(s) and " + jsFiles.length + " JavaScript file(s) checked.");
  console.log("PASS: Pack UUID, version, dependency and engine-version relationships are consistent.");
  console.log("PASS: Six base material blocks, six 64 × 64 PNG textures, half-slab, column, beam, trim and pedestal geometry, collision, selection and localization are consistent.");
  console.log("NOTE: Static checks and Node tests do not prove Minecraft runtime or Android compatibility.");
}
