import test from "node:test";
import assert from "node:assert/strict";
import { loadWorldState, saveWorldState, recordPlayerRegion } from "../behavior_packs/project_earth/scripts/systems/world-state.js";

function fakeWorld(initialValue) {
  let stored = initialValue;
  return {
    getDynamicProperty() { return stored; },
    setDynamicProperty(_key, value) { stored = value; },
    readStored() { return stored; }
  };
}

test("schema v1 and v2 saves migrate to player-first schema v4", () => {
  for (const schemaVersion of [1, 2, 3]) {
    const legacy = {
      schemaVersion,
      createdAt: 123,
      visitedRegions: { "minecraft:overworld:0:0": { lastSeen: 1000, visits: 3 } },
      settlements: [{ id: "legacy-crownfield", citizens: [{ id: "legacy-person" }] }],
      metrics: { regionVisits: 3 }
    };
    const state = loadWorldState(fakeWorld(JSON.stringify(legacy)));
    assert.equal(state.schemaVersion, 4);
    assert.equal(state.visitedRegions["minecraft:overworld:0:0"].visits, 3);
    assert.equal("settlements" in state, false);
    assert.equal(JSON.stringify(state).includes("citizens"), false);
  }
});

test("malformed and unsupported state safely falls back to player-first defaults", () => {
  const malformed = loadWorldState(fakeWorld("{not-json"));
  const unsupported = loadWorldState(fakeWorld(JSON.stringify({ schemaVersion: 99 })));
  assert.equal(malformed.schemaVersion, 4);
  assert.equal(unsupported.schemaVersion, 4);
  assert.equal("settlements" in malformed, false);
  assert.equal("settlements" in unsupported, false);
});

test("save and reload preserve player-first world metadata", () => {
  const storage = fakeWorld(undefined);
  const state = loadWorldState(storage);
  state.metrics.regionVisits = 42;
  saveWorldState(storage, state);
  const restored = loadWorldState(storage);
  assert.equal(restored.metrics.regionVisits, 42);
  assert.equal(restored.schemaVersion, 4);
  assert.equal("settlements" in restored, false);
});

test("player region tracking remains bounded and functional", () => {
  const state = loadWorldState(fakeWorld(undefined));
  const player = {
    location: { x: 12, y: 70, z: -4 },
    dimension: { id: "minecraft:overworld" }
  };
  recordPlayerRegion(state, player);
  assert.equal(state.metrics.regionVisits, 1);
  assert.equal(Object.keys(state.visitedRegions).length, 1);
});

test("oversized save is refused rather than overwriting persisted data", () => {
  const storage = fakeWorld("previous-good-save");
  const state = loadWorldState(fakeWorld(undefined));
  state.padding = "x".repeat(30000);
  assert.throws(() => saveWorldState(storage, state), /UTF-8 storage budget/);
  assert.equal(storage.readStored(), "previous-good-save");
});
