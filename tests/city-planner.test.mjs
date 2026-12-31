import test from "node:test";
import assert from "node:assert/strict";
import { createCityPlan, validateCityPlan, CITY_DISTRICT_IDS, CITY_MIN_LAND_AREA } from "../behavior_packs/project_earth/scripts/systems/city-planner.js";

test("creates six separate city districts connected by three planned corridors", () => {
  const plan = createCityPlan({ x: 1200, z: -800 });
  assert.equal(validateCityPlan(plan), true);
  assert.equal(plan.districts.length, 6);
  assert.equal(plan.corridors.length, 3);
  assert.deepEqual(new Set(plan.districts.map(d => d.id)), new Set(CITY_DISTRICT_IDS));
  assert.ok(plan.landArea >= CITY_MIN_LAND_AREA);
  assert.equal(plan.generationMode, "planned-not-built");
});

test("default metropolitan footprint exceeds the 100,000-block land-area target", () => {
  const plan = createCityPlan({ x: 0, z: 0 });
  assert.ok(plan.dimensions.width > 0 && plan.dimensions.depth > 0);
  assert.ok(plan.landArea > 100_000);
  assert.equal(plan.minimumAreaMet, true);
});

test("supports larger district scales while clamping unsafe inputs", () => {
  const normal = createCityPlan({ x: 0, z: 0 }, { districtSize: 256 });
  const large = createCityPlan({ x: 0, z: 0 }, { districtSize: 384 });
  assert.ok(large.landArea > normal.landArea);
  assert.equal(createCityPlan({ x: 0, z: 0 }, { districtSize: 99999 }).districts[0].bounds.width, 512);
});

test("rejects invalid origins and validates district separation", () => {
  assert.equal(createCityPlan({ x: 1.5, z: 2 }), null);
  assert.equal(createCityPlan(null), null);
  const plan = createCityPlan({ x: 0, z: 0 });
  const [a, b] = plan.districts;
  assert.ok(a.bounds.maxX < b.bounds.minX || b.bounds.maxX < a.bounds.minX ||
    a.bounds.maxZ < b.bounds.minZ || b.bounds.maxZ < a.bounds.minZ);
  assert.equal(validateCityPlan({ ...plan, landArea: 10 }), false);
});
