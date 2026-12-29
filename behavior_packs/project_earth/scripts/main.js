import { system, world } from "@minecraft/server";
import { loadWorldState, saveWorldState, recordPlayerRegion } from "./systems/world-state.js";
import { registerSovereignControls, tickSovereignAbilities } from "./systems/sovereign.js";
import { advanceSettlement } from "./systems/civilisation.js";

const PROJECT_VERSION = "0.2.0";
let worldState;

function log(message) {
  console.warn("[PROJECT EARTH " + PROJECT_VERSION + "] " + message);
}

try {
  worldState = loadWorldState(world);
  registerSovereignControls(world);
  log("Foundation and Crownfield settlement systems initialised.");
} catch (error) {
  log("Startup failed safely: " + String(error));
}

system.runInterval(() => {
  if (!worldState) return;
  try {
    for (const player of world.getAllPlayers()) {
      recordPlayerRegion(worldState, player);
      tickSovereignAbilities(player);
    }
  } catch (error) {
    log("Player runtime tick recovered from an error: " + String(error));
  }
}, 5);

system.runInterval(() => {
  if (!worldState) return;
  try {
    const gameHour = Math.floor(world.getTimeOfDay() / 1000);
    const gameDay = world.getDay();
    const absoluteTick = world.getAbsoluteTime();

    for (let index = 0; index < worldState.settlements.length; index += 1) {
      const result = advanceSettlement(
        worldState.settlements[index],
        gameHour,
        gameDay,
        absoluteTick
      );
      if (result.ok) worldState.settlements[index] = result.settlement;
      else log("Skipped invalid settlement at index " + index + ": " + result.reason);
    }
  } catch (error) {
    log("Civilisation simulation recovered from an error: " + String(error));
  }
}, 100);

system.runInterval(() => {
  if (!worldState) return;
  try {
    saveWorldState(world, worldState);
  } catch (error) {
    log("Periodic save failed safely; in-memory state retained: " + String(error));
  }
}, 200);

world.afterEvents.worldLoad.subscribe(() => log("World load event received."));
