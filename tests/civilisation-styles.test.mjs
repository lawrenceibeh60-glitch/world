import test from "node:test";
import assert from "node:assert/strict";
import {
  CIVILISATION_STYLES,
  getCivilisationStyle,
  getCivilisationStyleIds,
  validateCivilisationStyle
} from "../behavior_packs/project_earth/scripts/systems/civilisation-styles.js";

test("initial civilisation style catalogue contains six distinct families", () => {
  assert.equal(CIVILISATION_STYLES.length, 6);
  assert.deepEqual(getCivilisationStyleIds(), [
    "futurist", "medieval", "floral", "classical", "coastal", "industrial"
  ]);
  assert.equal(new Set(CIVILISATION_STYLES.map((style) => style.id)).size, 6);
});

test("every style defines architecture, districts, block families and palette", () => {
  for (const style of CIVILISATION_STYLES) {
    assert.equal(validateCivilisationStyle(style), true, style.id);
    assert.ok(style.architecture.length >= 3);
    assert.ok(style.districts.length >= 4);
    assert.ok(style.blockFamilies.length >= 5);
    assert.ok(style.palette.length >= 4);
  }
});

test("style lookup is exact and unknown styles return null", () => {
  assert.equal(getCivilisationStyle("medieval").name, "Medieval");
  assert.equal(getCivilisationStyle("not-a-style"), null);
});

test("invalid or duplicate style metadata is rejected", () => {
  assert.equal(validateCivilisationStyle(null), false);
  assert.equal(validateCivilisationStyle({
    id: "medieval",
    name: "Medieval",
    identity: "Historic",
    architecture: ["stone", "stone"],
    districts: ["market"],
    blockFamilies: ["walls"],
    palette: ["stone"]
  }), false);
});
