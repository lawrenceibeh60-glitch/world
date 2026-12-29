import test from "node:test";
import assert from "node:assert/strict";
import { loadWorldState, saveWorldState } from "../behavior_packs/project_earth/scripts/systems/world-state.js";

function fakeWorld(initialValue) {
  let stored = initialValue;
  return {
    getDynamicProperty() { return stored; },
    setDynamicProperty(_key, value) { stored = value; },
    readStored() { return stored; }
  };
}

test("schema v1 saves migrate without losing region history", () => {
  const legacy = {
    schemaVersion: 1,
    createdAt: 123,
    visitedRegions: { "minecraft:overworld:0:0": { lastSeen: 1000, visits: 3 } },
    metrics: { regionVisits: 3 }
  };
  const state = loadWorldState(fakeWorld(JSON.stringify(legacy)));
  assert.equal(state.schemaVersion, 2);
  assert.equal(state.visitedRegions["minecraft:overworld:0:0"].visits, 3);
  assert.equal(state.settlements[0].id, "crownfield");
});

test("malformed and unsupported state safely falls back to a starter world", () => {
  const malformed = loadWorldState(fakeWorld("{not-json"));
  const unsupported = loadWorldState(fakeWorld(JSON.stringify({ schemaVersion: 99 })));
  assert.equal(malformed.settlements[0].id, "crownfield");
  assert.equal(unsupported.settlements[0].id, "crownfield");
});

test("save and reload preserve settlement simulation data", () => {
  const storage = fakeWorld(undefined);
  const state = loadWorldState(storage);
  state.settlements[0].treasury = 9876;
  saveWorldState(storage, state);
  const restored = loadWorldState(storage);
  assert.equal(restored.settlements[0].treasury, 9876);
});

test("oversized save is refused rather than overwriting persisted data", () => {
  const storage = fakeWorld("previous-good-save");
  const state = loadWorldState(fakeWorld(undefined));
  state.padding = "x".repeat(30000);
  assert.throws(() => saveWorldState(storage, state), /UTF-8 storage budget/);
  assert.equal(storage.readStored(), "previous-good-save");
});
