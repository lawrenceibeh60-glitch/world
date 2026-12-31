import test from "node:test";
import assert from "node:assert/strict";
import { claimPlot, unclaimPlot, setTrustedPlayer, canBuildAt } from "../behavior_packs/project_earth/scripts/systems/property.js";

const owner = { id: "owner-1", name: "Owner" };
const guest = { id: "guest-1", name: "Guest" };
const outsider = { id: "outsider-1", name: "Outsider" };
function state() { return { claims: {} }; }

test("claims are chunk-aligned, dimension-specific and protected", () => {
  const s = state();
  assert.equal(claimPlot(s, owner, { x: 3, z: 5 }, "minecraft:overworld").ok, true);
  assert.equal(canBuildAt(s.claims, owner, "minecraft:overworld", { x: 15, z: 15 }), true);
  assert.equal(canBuildAt(s.claims, outsider, "minecraft:overworld", { x: 15, z: 15 }), false);
  assert.equal(canBuildAt(s.claims, outsider, "minecraft:nether", { x: 15, z: 15 }), true);
});

test("claims reject duplicate plots and enforce per-player limits", () => {
  const s = state();
  assert.equal(claimPlot(s, owner, { x: 0, z: 0 }, "minecraft:overworld").ok, true);
  assert.equal(claimPlot(s, guest, { x: 8, z: 8 }, "minecraft:overworld").reason, "already_claimed");
  for (let i = 1; i < 6; i++) assert.equal(claimPlot(s, owner, { x: i * 16, z: 0 }, "minecraft:overworld").ok, true);
  assert.equal(claimPlot(s, owner, { x: 160, z: 0 }, "minecraft:overworld").reason, "player_limit");
});

test("owners can trust and revoke builders without granting ownership", () => {
  const s = state();
  claimPlot(s, owner, { x: 0, z: 0 }, "minecraft:overworld");
  assert.equal(setTrustedPlayer(s, owner, { x: 0, z: 0 }, "minecraft:overworld", guest, true).ok, true);
  assert.equal(canBuildAt(s.claims, guest, "minecraft:overworld", { x: 2, z: 2 }), true);
  assert.equal(unclaimPlot(s, guest, { x: 0, z: 0 }, "minecraft:overworld").reason, "not_owner");
  assert.equal(setTrustedPlayer(s, owner, { x: 0, z: 0 }, "minecraft:overworld", guest, false).ok, true);
  assert.equal(canBuildAt(s.claims, guest, "minecraft:overworld", { x: 2, z: 2 }), false);
});

test("only the owner can unclaim and unclaim releases the plot", () => {
  const s = state();
  claimPlot(s, owner, { x: 0, z: 0 }, "minecraft:overworld");
  assert.equal(unclaimPlot(s, outsider, { x: 0, z: 0 }, "minecraft:overworld").reason, "not_owner");
  assert.equal(unclaimPlot(s, owner, { x: 0, z: 0 }, "minecraft:overworld").ok, true);
  assert.equal(canBuildAt(s.claims, outsider, "minecraft:overworld", { x: 0, z: 0 }), true);
});
