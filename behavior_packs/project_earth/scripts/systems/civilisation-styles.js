const STYLE_DEFINITIONS = [
  {
    id: "futurist",
    name: "Futuristic",
    identity: "Advanced urban civilisation built around vertical density, clean infrastructure and integrated mobility.",
    architecture: ["vertical silhouettes", "layered transit", "skybridges", "modular façades", "integrated lighting"],
    districts: ["civic-core", "research-campus", "high-density-residential", "innovation-quarter", "energy-quarter", "transit-hub"],
    blockFamilies: ["future-structural", "future-facade", "future-glass", "future-flooring", "future-lighting", "future-street"],
    palette: ["ceramic-white", "graphite", "cool-metal", "tinted-glass", "signal-cyan", "restrained-amber"]
  },
  {
    id: "medieval",
    name: "Medieval",
    identity: "Fortified historic settlements shaped by terrain, craft, trade and defensible civic spaces.",
    architecture: ["stone massing", "timber framing", "pitched roofs", "courtyards", "fortified gateways"],
    districts: ["castle-ward", "old-market", "craft-quarter", "residential-lanes", "farmland", "outer-village"],
    blockFamilies: ["medieval-masonry", "medieval-timber", "medieval-roofing", "medieval-ironwork", "medieval-paving", "medieval-lanterns"],
    palette: ["limestone", "weathered-granite", "oak", "dark-timber", "slate", "aged-iron"]
  },
  {
    id: "floral",
    name: "Floral and Garden",
    identity: "Calm, pedestrian-friendly settlements where architecture and carefully composed planting form one environment.",
    architecture: ["garden courtyards", "trellised façades", "canal edges", "conservatories", "soft rooflines"],
    districts: ["botanical-quarter", "canal-village", "garden-residential", "greenhouse-row", "flower-market", "quiet-square"],
    blockFamilies: ["garden-masonry", "garden-paths", "garden-trellis", "garden-glass", "garden-planters", "garden-waterworks"],
    palette: ["warm-ivory", "sage", "moss", "blossom-pink", "soft-lavender", "natural-stone"]
  },
  {
    id: "classical",
    name: "Classical",
    identity: "Monumental civic civilisation built around proportion, symmetry, public institutions and ceremonial spaces.",
    architecture: ["colonnades", "arcades", "formal axes", "monumental stairs", "framed plazas"],
    districts: ["forum", "museum-quarter", "academy-hill", "theatre-district", "civic-gardens", "ceremonial-avenue"],
    blockFamilies: ["classical-stone", "classical-columns", "classical-capitals", "classical-balustrades", "classical-paving", "classical-monuments"],
    palette: ["marble-white", "travertine", "sandstone", "bronze", "deep-olive", "civic-blue"]
  },
  {
    id: "coastal",
    name: "Coastal and Maritime",
    identity: "Waterfront civilisation organised around harbours, passenger movement, maritime trade and resilient shorelines.",
    architecture: ["waterfront terraces", "marina promenades", "raised walkways", "harbour sheds", "lighthouse forms"],
    districts: ["harbour-front", "marina", "port-logistics", "shipyard", "seaside-residential", "coastal-resort"],
    blockFamilies: ["coastal-stone", "marine-timber", "dock-hardware", "coastal-railings", "maritime-signage", "waterfront-lighting"],
    palette: ["salt-white", "sea-blue", "weathered-teak", "harbour-grey", "terracotta", "brass"]
  },
  {
    id: "industrial",
    name: "Industrial and Engineering",
    identity: "Production and logistics civilisation with legible infrastructure, robust structures and distinct industrial zoning.",
    architecture: ["exposed frames", "large-span roofs", "service gantries", "brick-and-steel façades", "freight corridors"],
    districts: ["heavy-industry", "light-industry", "freight-yard", "power-quarter", "warehouse-belt", "worker-residential"],
    blockFamilies: ["industrial-steel", "industrial-brick", "industrial-grates", "industrial-pipes", "industrial-vents", "industrial-lighting"],
    palette: ["fired-brick", "structural-steel", "soot-grey", "concrete", "safety-ochre", "oxidised-copper"]
  }
];

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function uniqueStringList(value) {
  return Array.isArray(value) && value.length > 0 &&
    value.every(isNonEmptyString) && new Set(value).size === value.length;
}

export function validateCivilisationStyle(style) {
  if (!style || typeof style !== "object") return false;
  if (!/^[a-z][a-z0-9-]{1,31}$/.test(style.id ?? "")) return false;
  if (!isNonEmptyString(style.name) || !isNonEmptyString(style.identity)) return false;
  return ["architecture", "districts", "blockFamilies", "palette"].every((key) =>
    uniqueStringList(style[key])
  );
}

export const CIVILISATION_STYLES = Object.freeze(
  STYLE_DEFINITIONS.map((style) => Object.freeze({
    ...style,
    architecture: Object.freeze([...style.architecture]),
    districts: Object.freeze([...style.districts]),
    blockFamilies: Object.freeze([...style.blockFamilies]),
    palette: Object.freeze([...style.palette])
  }))
);

export function getCivilisationStyle(id) {
  return CIVILISATION_STYLES.find((style) => style.id === id) ?? null;
}

export function getCivilisationStyleIds() {
  return CIVILISATION_STYLES.map((style) => style.id);
}
