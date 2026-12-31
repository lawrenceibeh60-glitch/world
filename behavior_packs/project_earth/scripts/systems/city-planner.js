export const CITY_DISTRICT_IDS = Object.freeze([
  "futuristic", "medieval", "floral", "classical", "coastal", "industrial"
]);

export const CITY_MIN_LAND_AREA = 100_000;
export const CITY_DEFAULT_DISTRICT_SIZE = 192;
export const CITY_DEFAULT_CORRIDOR_WIDTH = 24;
export const CITY_DEFAULT_TRANSIT_WIDTH = 12;

const GRID = Object.freeze([
  { id: "medieval", col: 0, row: 0 },
  { id: "floral", col: 1, row: 0 },
  { id: "coastal", col: 2, row: 0 },
  { id: "classical", col: 0, row: 1 },
  { id: "futuristic", col: 1, row: 1 },
  { id: "industrial", col: 2, row: 1 }
]);

function integer(value, fallback, min, max) {
  return Number.isInteger(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

function rect(x, z, width, depth) {
  return Object.freeze({ minX: x, minZ: z, maxX: x + width - 1, maxZ: z + depth - 1, width, depth, area: width * depth });
}

export function createCityPlan(origin, options = {}) {
  if (!origin || ![origin.x, origin.z].every(Number.isInteger)) return null;
  const districtSize = integer(options.districtSize, CITY_DEFAULT_DISTRICT_SIZE, 128, 512);
  const corridorWidth = integer(options.corridorWidth, CITY_DEFAULT_CORRIDOR_WIDTH, 16, 48);
  const transitWidth = integer(options.transitWidth, CITY_DEFAULT_TRANSIT_WIDTH, 8, 24);
  const gap = corridorWidth + transitWidth;
  const totalWidth = districtSize * 3 + gap * 2;
  const totalDepth = districtSize * 2 + gap;
  const startX = origin.x - Math.floor(totalWidth / 2);
  const startZ = origin.z - Math.floor(totalDepth / 2);
  const districts = GRID.map(({ id, col, row }) => {
    const x = startX + col * (districtSize + gap);
    const z = startZ + row * (districtSize + gap);
    return Object.freeze({ id, bounds: rect(x, z, districtSize, districtSize), centre: Object.freeze({ x: x + Math.floor(districtSize / 2), z: z + Math.floor(districtSize / 2) }) });
  });
  const corridors = Object.freeze([
    Object.freeze({ id: "north-south-west", bounds: rect(startX + districtSize, startZ, gap, totalDepth) }),
    Object.freeze({ id: "north-south-east", bounds: rect(startX + districtSize * 2 + gap, startZ, gap, totalDepth) }),
    Object.freeze({ id: "east-west", bounds: rect(startX, startZ + districtSize, totalWidth, gap) })
  ]);
  const landArea = districts.reduce((sum, item) => sum + item.bounds.area, 0) + corridors.reduce((sum, item) => sum + item.bounds.area, 0) - 2 * gap * gap;
  return Object.freeze({
    schemaVersion: 1,
    origin: Object.freeze({ x: origin.x, z: origin.z }),
    dimensions: Object.freeze({ width: totalWidth, depth: totalDepth }),
    landArea,
    minimumAreaMet: landArea >= CITY_MIN_LAND_AREA,
    districts: Object.freeze(districts),
    corridors,
    transit: Object.freeze({ width: transitWidth, connectsAllDistricts: true }),
    generationMode: "planned-not-built"
  });
}

export function validateCityPlan(plan) {
  if (!plan || plan.schemaVersion !== 1 || !Array.isArray(plan.districts) || plan.districts.length !== 6) return false;
  if (!Array.isArray(plan.corridors) || plan.corridors.length !== 3) return false;
  if (plan.landArea < CITY_MIN_LAND_AREA || plan.minimumAreaMet !== true) return false;
  const ids = plan.districts.map(d => d.id);
  if (new Set(ids).size !== CITY_DISTRICT_IDS.length || !CITY_DISTRICT_IDS.every(id => ids.includes(id))) return false;
  return plan.districts.every(d => d.bounds.width >= 128 && d.bounds.depth >= 128 &&
    d.bounds.area === d.bounds.width * d.bounds.depth &&
    Number.isInteger(d.centre.x) && Number.isInteger(d.centre.z));
}
