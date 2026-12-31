import { system, world, CustomCommandParamType, CustomCommandPermissionLevel } from "@minecraft/server";
import { loadWorldState, saveWorldState, recordPlayerRegion } from "./systems/world-state.js";
import { registerSovereignControls, tickSovereignAbilities } from "./systems/sovereign.js";
import { registerPropertySystem, registerPropertyCommands } from "./systems/property.js";
import { registerConstructionCommands } from "./systems/construction.js";
import { registerCityCommands, registerCityChatFallback, tickCityRoadJob, tickCityBuildingJob } from "./systems/city-commands.js";

const PROJECT_VERSION = "0.3.3";
let worldState;

function log(message) {
  console.warn("[PROJECT EARTH " + PROJECT_VERSION + "] " + message);
}

try {
  worldState = loadWorldState(world);
  system.beforeEvents.startup.subscribe((event) => {
    const registry = event.customCommandRegistry;
    const types = { CustomCommandParamType, CustomCommandPermissionLevel };
    for (const [label, register] of [
      ["city", () => registerCityCommands(registry, world, system, worldState, types)],
      ["plot", () => registerPropertyCommands(registry, world, system, worldState, types)],
      ["construction", () => registerConstructionCommands(registry, world, system, worldState, types)]
    ]) {
      try {
        register();
        log(label + " commands registered.");
      } catch (error) {
        log(label + " command registration failed: " + String(error));
      }
    }
  });
  try {
    registerCityChatFallback(world, system, worldState);
    log("City chat fallback registered (!earth city start/status/etc.).");
  } catch (error) {
    log("City chat fallback registration failed: " + String(error));
  }
  registerSovereignControls(world);
  registerPropertySystem(world, system, worldState);
  log("Player-first foundation initialised. Ambient citizen simulation is disabled.");
} catch (error) {
  log("Startup failed safely: " + String(error));
}

system.runInterval(() => {
  if (!worldState) return;
  try {
    tickCityRoadJob(world, system, worldState);
    tickCityBuildingJob(world, system, worldState);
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
    saveWorldState(world, worldState);
  } catch (error) {
    log("Periodic save failed safely; in-memory state retained: " + String(error));
  }
}, 200);

world.afterEvents.worldLoad.subscribe(() => log("World load event received."));
