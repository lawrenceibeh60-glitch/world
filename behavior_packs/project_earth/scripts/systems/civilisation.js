const MAX_CITIZENS_PER_SETTLEMENT = 64;
const MAX_BUILDINGS_PER_SETTLEMENT = 128;
const MAX_TREASURY = 2_000_000_000;
const MIN_TREASURY = 0;

export const STARTER_SETTLEMENT = Object.freeze({
  id: "crownfield",
  name: "Crownfield",
  region: "central-plains",
  foundedAt: 0,
  treasury: 12000,
  buildings: [
    { id: "royal-hall", kind: "government", zone: "civic", capacity: 0 },
    { id: "market-square", kind: "market", zone: "commercial", capacity: 8 },
    { id: "north-homes", kind: "residential", zone: "residential", capacity: 16 },
    { id: "farmstead", kind: "farm", zone: "agricultural", capacity: 4 },
    { id: "workshop", kind: "workshop", zone: "industrial", capacity: 4 }
  ],
  roads: [
    { id: "royal-avenue", connects: ["royal-hall", "market-square", "north-homes"] },
    { id: "farm-road", connects: ["market-square", "farmstead", "workshop"] }
  ],
  citizens: [
    { id: "citizen-001", name: "Mara", role: "farmer", homeId: "north-homes", workId: "farmstead", wallet: 40 },
    { id: "citizen-002", name: "Tobin", role: "merchant", homeId: "north-homes", workId: "market-square", wallet: 65 },
    { id: "citizen-003", name: "Ilya", role: "artisan", homeId: "north-homes", workId: "workshop", wallet: 50 },
    { id: "citizen-004", name: "Sera", role: "administrator", homeId: "north-homes", workId: "royal-hall", wallet: 80 }
  ],
  lastSimulatedTick: 0,
  lastPaidDay: -1,
  metrics: { simulationSteps: 0, payrollEvents: 0, revenueGenerated: 0, payrollPaid: 0 }
});

const ROLE_PAY = Object.freeze({
  farmer: 12,
  merchant: 14,
  artisan: 15,
  administrator: 18
});

const ROLE_DAILY_OUTPUT = Object.freeze({
  farmer: 22,
  merchant: 28,
  artisan: 24,
  administrator: 0
});

function validId(value) {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,47}$/.test(value);
}

function clampInteger(value, min, max, fallback) {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, Math.floor(value))) : fallback;
}

export function createStarterSettlement() {
  return JSON.parse(JSON.stringify(STARTER_SETTLEMENT));
}

export function validateSettlement(input) {
  if (!input || typeof input !== "object" || !validId(input.id)) return null;
  if (!Array.isArray(input.buildings) || !Array.isArray(input.citizens) || !Array.isArray(input.roads)) return null;
  if (input.buildings.length > MAX_BUILDINGS_PER_SETTLEMENT || input.citizens.length > MAX_CITIZENS_PER_SETTLEMENT) return null;

  const buildingIds = new Set();
  for (const building of input.buildings) {
    if (!building || !validId(building.id) || buildingIds.has(building.id)) return null;
    buildingIds.add(building.id);
  }
  const citizenIds = new Set();
  const citizens = [];
  for (const citizen of input.citizens) {
    if (!citizen || !validId(citizen.id) || citizenIds.has(citizen.id)) return null;
    if (!buildingIds.has(citizen.homeId) || !buildingIds.has(citizen.workId)) return null;
    if (typeof citizen.name !== "string" || citizen.name.length < 1 || citizen.name.length > 32) return null;
    if (!Object.hasOwn(ROLE_PAY, citizen.role)) return null;
    citizenIds.add(citizen.id);
    citizens.push({
      id: citizen.id,
      name: citizen.name,
      role: citizen.role,
      homeId: citizen.homeId,
      workId: citizen.workId,
      wallet: clampInteger(citizen.wallet, 0, MAX_TREASURY, 0),
      activity: ["home", "work", "leisure"].includes(citizen.activity) ? citizen.activity : "home",
      destinationId: buildingIds.has(citizen.destinationId) ? citizen.destinationId : citizen.homeId
    });
  }
  const roads = input.roads.filter((road) =>
    road && validId(road.id) && Array.isArray(road.connects) &&
    road.connects.length >= 2 && road.connects.every((id) => buildingIds.has(id))
  ).slice(0, 128).map((road) => ({ id: road.id, connects: [...new Set(road.connects)] }));

  return {
    id: input.id,
    name: typeof input.name === "string" ? input.name.slice(0, 48) : input.id,
    region: typeof input.region === "string" ? input.region.slice(0, 48) : "unassigned",
    foundedAt: clampInteger(input.foundedAt, 0, Number.MAX_SAFE_INTEGER, 0),
    treasury: clampInteger(input.treasury, MIN_TREASURY, MAX_TREASURY, 0),
    buildings: input.buildings.map((b) => ({
      id: b.id,
      kind: typeof b.kind === "string" ? b.kind.slice(0, 24) : "utility",
      zone: typeof b.zone === "string" ? b.zone.slice(0, 24) : "mixed",
      capacity: clampInteger(b.capacity, 0, 256, 0)
    })),
    roads,
    citizens,
    lastSimulatedTick: clampInteger(input.lastSimulatedTick, 0, Number.MAX_SAFE_INTEGER, 0),
    lastPaidDay: clampInteger(input.lastPaidDay, -1, Number.MAX_SAFE_INTEGER, -1),
    metrics: {
      simulationSteps: clampInteger(input.metrics?.simulationSteps, 0, Number.MAX_SAFE_INTEGER, 0),
      payrollEvents: clampInteger(input.metrics?.payrollEvents, 0, Number.MAX_SAFE_INTEGER, 0),
      revenueGenerated: clampInteger(input.metrics?.revenueGenerated, 0, MAX_TREASURY, 0),
      payrollPaid: clampInteger(input.metrics?.payrollPaid, 0, MAX_TREASURY, 0)
    }
  };
}

export function getCitizenActivity(gameHour) {
  const hour = ((Math.floor(gameHour) % 24) + 24) % 24;
  if (hour >= 7 && hour < 17) return "work";
  if (hour >= 17 && hour < 21) return "leisure";
  return "home";
}

export function advanceSettlement(input, gameHour, gameDay, tick) {
  const settlement = validateSettlement(input);
  if (!settlement) return { ok: false, reason: "invalid-settlement" };
  if (!Number.isFinite(tick) || tick < settlement.lastSimulatedTick) {
    return { ok: false, reason: "invalid-tick" };
  }

  const activity = getCitizenActivity(gameHour);
  for (const citizen of settlement.citizens) {
    citizen.activity = activity;
    citizen.destinationId = activity === "work" ? citizen.workId :
      activity === "leisure" ? settlement.buildings.find((b) => b.kind === "market")?.id ?? citizen.homeId :
      citizen.homeId;
  }

  if (Number.isInteger(gameDay) && gameDay > settlement.lastPaidDay) {
    let grossOutput = 0;
    let payroll = 0;
    for (const citizen of settlement.citizens) {
      grossOutput += ROLE_DAILY_OUTPUT[citizen.role];
      payroll += ROLE_PAY[citizen.role];
    }
    settlement.treasury = Math.min(MAX_TREASURY, settlement.treasury + grossOutput);
    const affordablePayroll = Math.min(payroll, settlement.treasury);
    settlement.treasury -= affordablePayroll;
    const paymentRatio = payroll > 0 ? affordablePayroll / payroll : 0;
    for (const citizen of settlement.citizens) {
      const payment = Math.floor(ROLE_PAY[citizen.role] * paymentRatio);
      citizen.wallet = Math.min(MAX_TREASURY, citizen.wallet + payment);
    }
    settlement.lastPaidDay = gameDay;
    settlement.metrics.payrollEvents += 1;
    settlement.metrics.revenueGenerated = Math.min(
      MAX_TREASURY,
      settlement.metrics.revenueGenerated + grossOutput
    );
    settlement.metrics.payrollPaid = Math.min(
      MAX_TREASURY,
      settlement.metrics.payrollPaid + affordablePayroll
    );
  }

  settlement.lastSimulatedTick = tick;
  settlement.metrics.simulationSteps += 1;
  return { ok: true, settlement };
}

export function getSettlementSummary(input) {
  const settlement = validateSettlement(input);
  if (!settlement) return null;
  return {
    id: settlement.id,
    name: settlement.name,
    population: settlement.citizens.length,
    employed: settlement.citizens.filter((c) => Boolean(c.workId)).length,
    buildings: settlement.buildings.length,
    roads: settlement.roads.length,
    treasury: settlement.treasury,
    simulationSteps: settlement.metrics.simulationSteps
  };
}
