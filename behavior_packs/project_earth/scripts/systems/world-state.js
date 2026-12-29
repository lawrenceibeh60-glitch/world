import { createStarterSettlement, validateSettlement } from "./civilisation.js";

const PROPERTY_KEY = "earth:world_state";
const SCHEMA_VERSION = 2;
const MAX_VISITED_REGIONS = 128;
const MAX_SETTLEMENTS = 16;
const REGION_SIZE = 256;
const MAX_SERIALIZED_STATE_BYTES = 28000;

function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    projectVersion: "0.2.0",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    visitedRegions: {},
    settlements: [createStarterSettlement()],
    metrics: { regionVisits: 0 }
  };
}

function sanitiseState(candidate) {
  if (!candidate || typeof candidate !== "object" ||
      ![1, SCHEMA_VERSION].includes(candidate.schemaVersion)) {
    return createDefaultState();
  }

  const state = createDefaultState();
  const regions = candidate.visitedRegions;
  if (regions && typeof regions === "object" && !Array.isArray(regions)) {
    for (const [key, value] of Object.entries(regions).slice(-MAX_VISITED_REGIONS)) {
      if (typeof key === "string" && value && Number.isFinite(value.lastSeen)) {
        state.visitedRegions[key] = {
          lastSeen: value.lastSeen,
          visits: Number.isFinite(value.visits) ? Math.max(1, Math.floor(value.visits)) : 1
        };
      }
    }
  }

  const savedSettlements = Array.isArray(candidate.settlements) ? candidate.settlements : [];
  const validSettlements = [];
  const seenIds = new Set();
  for (const rawSettlement of savedSettlements.slice(0, MAX_SETTLEMENTS)) {
    const settlement = validateSettlement(rawSettlement);
    if (settlement && !seenIds.has(settlement.id)) {
      validSettlements.push(settlement);
      seenIds.add(settlement.id);
    }
  }
  state.settlements = validSettlements.length ? validSettlements : [createStarterSettlement()];

  const visits = candidate.metrics?.regionVisits;
  state.metrics.regionVisits = Number.isFinite(visits) ? Math.max(0, Math.floor(visits)) : 0;
  state.createdAt = Number.isFinite(candidate.createdAt) ? candidate.createdAt : state.createdAt;
  state.updatedAt = Date.now();
  return state;
}

export function loadWorldState(world) {
  try {
    const raw = world.getDynamicProperty(PROPERTY_KEY);
    if (typeof raw !== "string" || raw.length === 0) return createDefaultState();
    return sanitiseState(JSON.parse(raw));
  } catch (error) {
    console.warn("[PROJECT EARTH] State unreadable; safe defaults loaded: " + String(error));
    return createDefaultState();
  }
}

function utf8ByteLength(value) {
  let bytes = 0;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 0x7f) bytes += 1;
    else if (code <= 0x7ff) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff &&
             index + 1 < value.length &&
             value.charCodeAt(index + 1) >= 0xdc00 &&
             value.charCodeAt(index + 1) <= 0xdfff) {
      bytes += 4;
      index += 1;
    } else bytes += 3;
  }
  return bytes;
}

export function saveWorldState(world, state) {
  state.updatedAt = Date.now();
  const serialised = JSON.stringify(state);
  if (utf8ByteLength(serialised) > MAX_SERIALIZED_STATE_BYTES) {
    throw new Error("World state exceeds the safe UTF-8 storage budget; refusing to overwrite saved data.");
  }
  world.setDynamicProperty(PROPERTY_KEY, serialised);
}

export function recordPlayerRegion(state, player) {
  const location = player.location;
  const key = player.dimension.id + ":" +
    Math.floor(location.x / REGION_SIZE) + ":" +
    Math.floor(location.z / REGION_SIZE);
  const now = Date.now();
  const existing = state.visitedRegions[key];

  if (existing) {
    if (now - existing.lastSeen > 60000) {
      existing.visits += 1;
      state.metrics.regionVisits += 1;
    }
    existing.lastSeen = now;
    return;
  }

  if (Object.keys(state.visitedRegions).length >= MAX_VISITED_REGIONS) {
    const oldestKey = Object.entries(state.visitedRegions)
      .sort((a, b) => a[1].lastSeen - b[1].lastSeen)[0]?.[0];
    if (oldestKey) delete state.visitedRegions[oldestKey];
  }
  state.visitedRegions[key] = { lastSeen: now, visits: 1 };
  state.metrics.regionVisits += 1;
}
