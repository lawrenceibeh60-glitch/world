const TAGS = {
  flight: "earth:flight_assist",
  speed: "earth:speed_assist",
  aura: "earth:sovereign_aura"
};

const CONTROL_ITEMS = {
  "minecraft:feather": "flight",
  "minecraft:sugar": "speed",
  "minecraft:amethyst_shard": "aura"
};

function toggleTag(player, tag, label) {
  if (player.hasTag(tag)) {
    player.removeTag(tag);
    player.sendMessage("[PROJECT EARTH] " + label + " disabled.");
  } else {
    player.addTag(tag);
    player.sendMessage("[PROJECT EARTH] " + label + " enabled.");
  }
}

export function registerSovereignControls(world) {
  world.afterEvents.itemUse.subscribe((event) => {
    const player = event.source;
    if (player.typeId !== "minecraft:player") return;
    const ability = CONTROL_ITEMS[event.itemStack.typeId];
    if (!ability) return;
    if (ability === "flight") toggleTag(player, TAGS.flight, "Flight assistance");
    if (ability === "speed") toggleTag(player, TAGS.speed, "Forward speed assistance");
    if (ability === "aura") toggleTag(player, TAGS.aura, "Sovereign aura");
  });
}

export function tickSovereignAbilities(player) {
  if (player.hasTag(TAGS.flight)) {
    const view = player.getViewDirection();
    const verticalLift = Math.max(-0.025, Math.min(0.075, view.y * 0.075));
    player.applyImpulse({ x: 0, y: verticalLift, z: 0 });
    player.addEffect("slow_falling", 12, { amplifier: 0, showParticles: false });
  }
  if (player.hasTag(TAGS.speed)) {
    const view = player.getViewDirection();
    player.applyImpulse({
      x: view.x * 0.11,
      y: Math.max(-0.015, view.y * 0.025),
      z: view.z * 0.11
    });
    player.addEffect("speed", 12, { amplifier: 1, showParticles: false });
  }
  if (player.hasTag(TAGS.aura)) {
    player.addEffect("resistance", 12, { amplifier: 0, showParticles: false });
  }
}
