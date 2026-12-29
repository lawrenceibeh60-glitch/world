import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const bp = join(root, "behavior_packs/project_earth");
const rp = join(root, "resource_packs/project_earth");
const ids = ["future_panel", "medieval_stone", "floral_tile", "classical_marble", "coastal_timber", "industrial_steel"];

test("all six initial custom block definitions are valid full-cube construction blocks", async () => {
  for (const id of ids) {
    const file = join(bp, "blocks", id + ".json");
    const doc = JSON.parse(await readFile(file, "utf8"));
    assert.equal(doc.format_version, "1.21.80", id);
    assert.equal(doc["minecraft:block"].description.identifier, "earth:" + id, id);
    assert.equal(doc["minecraft:block"].description.menu_category.category, "construction", id);
    const components = doc["minecraft:block"].components;
    assert.equal(components["minecraft:geometry"], "minecraft:geometry.full_block", id);
    assert.ok(components["minecraft:material_instances"]["*"], id);
    assert.equal(components["minecraft:item_visual"].geometry, "minecraft:geometry.full_block", id);
  }
});

test("each custom block material points to an existing terrain texture and PNG", async () => {
  const terrain = JSON.parse(await readFile(join(rp, "textures/terrain_texture.json"), "utf8"));
  for (const id of ids) {
    const doc = JSON.parse(await readFile(join(bp, "blocks", id + ".json"), "utf8"));
    const textureKey = doc["minecraft:block"].components["minecraft:material_instances"]["*"].texture;
    assert.ok(terrain.texture_data[textureKey], "Missing terrain texture key: " + textureKey);
    const texturePath = terrain.texture_data[textureKey].textures;
    assert.equal(typeof texturePath, "string");
    await access(join(rp, texturePath + ".png"));
  }
});

test("all six blocks have localized names", async () => {
  const languages = JSON.parse(await readFile(join(rp, "texts/languages.json"), "utf8"));
  const lang = await readFile(join(rp, "texts/en_US.lang"), "utf8");
  assert.ok(languages.includes("en_US"));
  for (const id of ids) assert.match(lang, new RegExp("^tile\\.earth:" + id + "\\.name=.+$", "m"));
});

test("custom block identifiers are unique and remain inside earth namespace", async () => {
  const found = [];
  for (const id of ids) {
    const doc = JSON.parse(await readFile(join(bp, "blocks", id + ".json"), "utf8"));
    found.push(doc["minecraft:block"].description.identifier);
  }
  assert.equal(new Set(found).size, found.length);
  assert.ok(found.every((id) => id.startsWith("earth:")));
});
