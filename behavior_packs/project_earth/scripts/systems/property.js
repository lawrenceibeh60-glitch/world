import { CustomCommandParamType, CustomCommandPermissionLevel } from "@minecraft/server";
const CLAIM_SIZE = 16;
const MAX_CLAIMS = 96;
const MAX_CLAIMS_PER_PLAYER = 6;
const MAX_TRUSTED_PLAYERS = 12;
const COMMAND_PREFIX = "!earth";

function chunkKey(dimensionId, x, z) {
  return dimensionId + ":" + Math.floor(x / CLAIM_SIZE) + ":" + Math.floor(z / CLAIM_SIZE);
}

export function getClaimAt(claims, dimensionId, x, z) {
  return claims[chunkKey(dimensionId, x, z)] ?? null;
}

export function claimPlot(state, player, location, dimensionId) {
  const key = chunkKey(dimensionId, location.x, location.z);
  if (state.claims[key]) return { ok: false, reason: "already_claimed" };
  const owned = Object.values(state.claims).filter((claim) => claim.ownerId === player.id).length;
  if (owned >= MAX_CLAIMS_PER_PLAYER) return { ok: false, reason: "player_limit" };
  if (Object.keys(state.claims).length >= MAX_CLAIMS) return { ok: false, reason: "world_limit" };
  state.claims[key] = {
    ownerId: player.id,
    ownerName: player.name,
    dimensionId,
    chunkX: Math.floor(location.x / CLAIM_SIZE),
    chunkZ: Math.floor(location.z / CLAIM_SIZE),
    trusted: [],
    createdAt: Date.now()
  };
  return { ok: true, key };
}

export function unclaimPlot(state, player, location, dimensionId) {
  const key = chunkKey(dimensionId, location.x, location.z);
  const claim = state.claims[key];
  if (!claim) return { ok: false, reason: "not_claimed" };
  if (claim.ownerId !== player.id) return { ok: false, reason: "not_owner" };
  delete state.claims[key];
  return { ok: true, key };
}

export function setTrustedPlayer(state, owner, location, dimensionId, target, trusted) {
  const key = chunkKey(dimensionId, location.x, location.z);
  const claim = state.claims[key];
  if (!claim) return { ok: false, reason: "not_claimed" };
  if (claim.ownerId !== owner.id) return { ok: false, reason: "not_owner" };
  if (!target || target.id === owner.id) return { ok: false, reason: "invalid_target" };
  const list = claim.trusted ?? (claim.trusted = []);
  const index = list.indexOf(target.id);
  if (trusted) {
    if (index >= 0) return { ok: false, reason: "already_trusted" };
    if (list.length >= MAX_TRUSTED_PLAYERS) return { ok: false, reason: "trust_limit" };
    list.push(target.id);
  } else {
    if (index < 0) return { ok: false, reason: "not_trusted" };
    list.splice(index, 1);
  }
  return { ok: true, key };
}

export function canBuildAt(claims, player, dimensionId, location) {
  const claim = getClaimAt(claims, dimensionId, location.x, location.z);
  return !claim || claim.ownerId === player.id || (claim.trusted ?? []).includes(player.id);
}

function reply(player, message) {
  player.sendMessage("[PROJECT EARTH] " + message);
}

function onlinePlayer(world, name) {
  const wanted = name.trim().toLowerCase();
  return world.getAllPlayers().find((candidate) => candidate.name.toLowerCase() === wanted);
}

export function registerPropertyCommands(registry, world, system, state) {
  registry.registerEnum("earth:plot_action", ["claim", "unclaim", "info", "trust", "untrust"]);
  registry.registerCommand({
    name: "earth:plot",
    description: "Manage your PROJECT EARTH plot and trusted builders",
    permissionLevel: CustomCommandPermissionLevel.Any,
    mandatoryParameters: [{ type: CustomCommandParamType.Enum, name: "earth:plot_action" }],
    optionalParameters: [{ type: CustomCommandParamType.String, name: "playerName" }]
  }, (origin, args) => {
    const sender = origin.sourceEntity;
    if (!sender || sender.typeId !== "minecraft:player") return;
    const action = args[0];
    const targetName = typeof args[1] === "string" ? args[1] : "";
    system.run(() => {
      try {
        const location = sender.location;
        const dimensionId = sender.dimension.id;
        if (action === "claim") {
          const result = claimPlot(state, sender, location, dimensionId);
          reply(sender, result.ok ? "Plot claimed. This 16×16 area is protected. Use /earth:plot trust <playerName> to invite a builder." : reasonText(result.reason));
        } else if (action === "unclaim") {
          const result = unclaimPlot(state, sender, location, dimensionId);
          reply(sender, result.ok ? "Your plot is now unclaimed." : reasonText(result.reason));
        } else if (action === "trust" || action === "untrust") {
          const target = onlinePlayer(world, targetName);
          if (!target) return reply(sender, "That exact player must be online. Usage: /earth:plot trust <playerName>");
          const result = setTrustedPlayer(state, sender, location, dimensionId, target, action === "trust");
          reply(sender, result.ok ? (action === "trust" ? target.name + " can now build here." : target.name + " can no longer build here.") : reasonText(result.reason));
        } else if (action === "info") {
          const claim = getClaimAt(state.claims, dimensionId, location.x, location.z);
          reply(sender, claim ? "Claim owner: " + claim.ownerName + ". Trusted builders: " + (claim.trusted?.length ?? 0) + "." : "This 16×16 plot is unclaimed.");
        }
      } catch (error) {
        reply(sender, "That action could not be completed safely: " + String(error));
      }
    });
  });
}

function reasonText(reason) {
  return ({
    already_claimed: "This plot is already claimed.",
    player_limit: "You have reached the limit of 6 plots.",
    world_limit: "The world has reached its safe claim capacity.",
    not_claimed: "This plot is not claimed.",
    not_owner: "Only the plot owner can do that.",
    invalid_target: "That player cannot be added.",
    already_trusted: "That player is already trusted here.",
    trust_limit: "This plot has reached its trusted-player limit.",
    not_trusted: "That player is not trusted here."
  })[reason] ?? "The request was not accepted.";
}

export function registerPropertySystem(world, system, state) {
  world.beforeEvents.playerBreakBlock.subscribe((event) => {
    if (canBuildAt(state.claims, event.player, event.dimension.id, event.block.location)) return;
    event.cancel = true;
    system.run(() => reply(event.player, "This plot is protected by " + (getClaimAt(state.claims, event.dimension.id, event.block.location.x, event.block.location.z)?.ownerName ?? "its owner") + "."));
  });
  const placeSignal = world.beforeEvents.playerPlaceBlock;
  if (placeSignal?.subscribe) placeSignal.subscribe((event) => {
    if (canBuildAt(state.claims, event.player, event.dimension.id, event.block.location)) return;
    event.cancel = true;
    system.run(() => reply(event.player, "You do not have build permission in this plot."));
  });
  else console.warn("[PROJECT EARTH] Placement protection is unavailable in this runtime API; break protection remains active.");
}
