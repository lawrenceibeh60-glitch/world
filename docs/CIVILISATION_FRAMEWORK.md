# PROJECT EARTH — Player-First Civilisation Framework

## Product direction

PROJECT EARTH is a multiplayer civilisation platform for Minecraft Bedrock Android. Players are the inhabitants. The project does not use ambient citizen populations, citizen schedules, NPC payroll or NPC social simulation to make a settlement appear alive.

The world should feel inhabited through player activity, player-owned property, businesses, public infrastructure, community projects, transport, governance and persistent world systems.

## Non-negotiable exclusions

- No ambient citizen/NPC population system.
- No citizen records, home/work/leisure schedules or simulated citizen wallets.
- No NPC pathfinding or citizen relationship AI.
- No fake NPC crowds used as a substitute for player activity.
- Do not reintroduce citizen simulation under another name.

Hostile creatures or ordinary Minecraft mobs are not the target of this exclusion; the excluded system is the civilisation population simulation.

## Civilisation style families

Each style is a complete architectural and environmental language. Styles must not be implemented as a single generic structure set with palette swaps.

### 1. Futuristic / advanced
- High-rise and supertall building systems, modular towers and distinctive silhouettes.
- Smart transit corridors, elevated rail, skybridges and layered pedestrian networks.
- Research campuses, civic technology centres, energy facilities, space/aviation hubs and premium residential districts.
- Original façade systems: glass assemblies, metal/composite panels, illuminated trims, structural ribs, clean interior floor and ceiling families.
- Lighting and signage designed for readability without excessive emissive spam.

### 2. Medieval / fortified
- Castles, keeps, curtain walls, gates, towers, courtyards and defensive landscape.
- Dense old towns, timber/stone houses, guild halls, markets, workshops, inns, farms and bridges.
- Original stone courses, carved masonry, roof tiles, timber framing, decorative ironwork and period-appropriate doors/windows.
- Street hierarchy follows terrain and settlement history rather than modern grid assumptions.

### 3. Floral / garden / tranquil
- Garden towns, conservatories, botanical parks, flower-covered façades, canals, courtyards and quiet residential lanes.
- Greenhouses, nurseries, tea houses, garden markets, water features and pedestrian-first public spaces.
- Original botanical masonry, trellis pieces, garden edging, floral glass, planters, decorative leaves and path families.
- Planting must be composed and performance-aware, not indiscriminate particle or foliage spam.

### 4. Classical / monumental
- Civic plazas, museums, libraries, academies, theatres, columned halls, monuments and ceremonial avenues.
- Symmetry, proportion, stairs, arcades, courtyards and carefully framed sightlines.
- Original stone, marble-like surfaces, capitals, columns, balustrades, statues and civic lighting.

### 5. Coastal / maritime
- Harbours, marinas, seawalls, promenades, lighthouses, shipyards, waterfront housing and resorts.
- Functional port zoning, cargo areas, passenger terminals, fishing districts and coastal roads.
- Original weathered stone, marine timber, dock fittings, bollards, railings, canopies and maritime signage.

### 6. Industrial / engineering
- Factories, workshops, warehouses, power and water infrastructure, freight rail and logistics districts.
- Clear separation between heavy industry, light industry, worker housing and public areas.
- Original structural steel, brick, riveted panels, pipes, grates, vents, service doors and industrial lighting.

These six are the initial style families, not a limit. New families should be added through the same content contract.

## Shared civilisation systems

- Player identity and permissions.
- Property ownership, leases and sale history.
- Player-operated shops, services and businesses.
- Server-authoritative money, banking and validated transactions.
- Player employment contracts and player-to-player wages.
- Public works, construction permissions and maintenance.
- Transport networks and route infrastructure.
- Governance, laws, taxation and civic budgets where enabled by server configuration.
- Region and district metadata.
- Community projects and settlement milestones.

No feature should claim to be functional until its data model, runtime behaviour, persistence and multiplayer authority are implemented and tested.

## Original block programme

Create original block families with consistent naming, texture standards and geometry. Candidate families include:

- Structural: beams, columns, frames, slabs, stairs, trims and façade modules.
- Surface: wall panels, masonry courses, cladding, flooring, paving and roofing.
- Openings: windows, doors, arches, shutters and glass assemblies.
- Lighting: lamps, strips, lanterns, bollards and architectural fixtures.
- Street furniture: benches, signs, planters, barriers, railings, bins and transit fixtures.
- Interior: counters, shelving, desks, cabinets, seating and decorative fixtures.
- Nature: planters, trellises, garden edging, floral panels and water-garden components.

For every custom block, verify current stable Bedrock support for its component set, geometry, material instances, render method, collision, selection box, light behaviour, mining and placement. Do not assume Java block states, connected textures or custom rendering features are available. Unsupported visual effects must have a graceful vanilla-compatible fallback.

## Quality bar

- Every style needs a documented palette, shape language, block catalogue and reference build.
- Textures must be original, cohesive, readable at Minecraft scale and authored at consistent resolutions.
- Buildings need believable proportions, rooflines, façades, entrances and interiors where promised.
- Public spaces must be designed as complete compositions, not random decoration.
- Structures must be tested for block/entity counts, lighting, collision, path clearance and mobile performance.
- Resource-pack assets must be checked for missing references and pack validation errors.
- Screenshots or runtime evidence are required before calling a style complete.

## Build order

1. Remove the legacy citizen simulation and migrate world state.
2. Establish the style/block content schema and technical asset standards.
3. Build one high-quality reference structure per style family.
4. Create the first original block families and validate them in Bedrock.
5. Add safe, player-triggered construction and placement systems.
6. Add property ownership and player-operated economy.
7. Add transport and public infrastructure.
8. Expand into districts and interconnected cities after measured performance.

## Multiplayer and performance requirements

- Prefer server-authoritative state for money, ownership and permissions.
- Keep world edits explicit, bounded and protected against overwriting player builds.
- Avoid unbounded entity ticking, huge synchronous placement loops and oversized dynamic properties.
- Use region activation and per-tick work budgets.
- Keep single-player compatibility where practical.
- CI tests are not Minecraft runtime tests; Android and dedicated-server verification must be recorded separately.
