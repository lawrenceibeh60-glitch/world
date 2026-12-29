const PROPERTY_KEY = "earth:world_state";
const SCHEMA_VERSION = 1;
const MAX_VISITED_REGIONS = 128;
const REGION_SIZE = 256;

function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    projectVersion: "0.1.0",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    visitedRegions: {},
    metrics: { regionVisits: 0 }
  };
}

function sanitiseState(candidate) {
  if (!candidate || typeof candidate !== "object" || candidate.schemaVersion !== SCHEMA_VERSION) {
    return createDefaultState();
  }
  const state = createDefaultState();
  const regions = candidate.visitedRegions;
  if (regions && typeof regions === "object" && !Array.isArray(regions)) {
    for (const [key, value] of Object.entries(regions).slice(-MAX_VISITED_REGIONS)) {
      if (typeof key === "string" && value && typeof value.lastSeen === "number") {
        state.visitedRegions[key] = {
          lastSeen: value.lastSeen,
          visits: Number.isFinite(value.visits) ? Math.max(1, Math.floor(value.visits)) : 1
        };
      }
    }
  }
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

export function saveWorldState(world, state) {
  state.updatedAt = Date.now();
  world.setDynamicProperty(PROPERTY_KEY, JSON.stringify(state));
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
