# Project Earth — Metropolitan City Generation Architecture

## Design target

Project Earth is planned as six distinct city districts in one connected metropolitan region, not one uniform city divided into themed neighbourhoods. The default plan exceeds the 100,000-block ground-footprint target. The planner is configurable for larger districts.

## Six city identities

- Futuristic: high-rise skyline, civic technology campus, elevated transport and dense downtown.
- Medieval: fortified historic core, castle/keep landmark, market streets and outer residential wards.
- Floral: botanical institutions, garden neighbourhoods, greenhouses, woodland and landscaped public realm.
- Classical: monumental civic centre, colonnaded avenues, public squares, amphitheatre-style landmark and formal gardens.
- Coastal: harbour, marina, waterfront promenade, docks, beaches and coastal neighbourhoods.
- Industrial: factory campus, logistics yards, warehouses, rail freight and engineering landmarks.

Each city needs its own street hierarchy, skyline silhouette, building grammar, materials, public spaces and signature landmark.

## Metropolitan structure

The current pure planner lays out six separate 192×192-block district footprints in a 3-by-2 arrangement. Planned corridors connect them, with reserved transit width. It returns exact district bounds, centres, corridor bounds, dimensions and a ground-area estimate. District size and corridor dimensions can be increased within bounded limits.

This is the planning foundation. Executable road, transit-guideway and building passes consume the plan incrementally. Road cells sample a bounded vertical terrain column and choose dry-ground, raised-water-crossing or natural-rock tunnel treatment where safe.

## Generation pipeline to implement

1. Survey and approve a target region. Reject protected claims, occupied builds and unsuitable terrain unless an explicit safe policy is selected.
2. Generate and persist a deterministic master plan and seed.
3. Produce a road and transit graph with intersections, bridges and terrain-aware route alternatives.
4. Reserve parcels for landmarks, civic spaces, residential blocks, commerce, industry, parks and utilities.
5. Generate buildings from style-specific modular grammars and curated landmark blueprints.
6. Generate terrain transitions, forests, gardens, waterfronts and public-space detailing.
7. Schedule bounded chunk/region work, persist checkpoints, and support pause/resume/cancel.
8. Validate the completed plan and report skipped or failed parcels.

## Full generation entry point

Use `/earth:city start` to initialise the road/transit and building jobs together. The two jobs remain independently checkpointed and can pause/resume independently when a target chunk is not loaded. Bedrock chunk availability is player/server controlled; the add-on does not claim to force-load the entire metropolitan footprint. Move near the next work region and run `/earth:city resume` after an unloaded-chunk pause.

## Scale and performance rules

- Never attempt to place the entire metropolis in one tick or one command callback.
- Build incrementally with a strict per-tick placement budget and chunk-aware scheduling.
- Persist deterministic plan data and progress checkpoints so interrupted jobs can resume.
- Keep player-built areas protected; do not silently clear a huge rectangular region.
- Preflight each bounded construction section and report partial completion accurately.
- Treat render distance as a viewing setting, not as a guarantee of generation throughput.
- Benchmark on Bedrock Android and the intended multiplayer server before choosing default batch sizes.

## Current implementation status

Implemented: deterministic six-district footprint planner, parcel layouts, road foundation jobs, terrain-adaptive dry roads, raised bridge decks with water-only supports, natural-terrain tunnel excavation with a three-block clearance preflight and tunnel lighting, separate rail guideways with axis-aligned rail placement, paired passenger platforms and station lighting, streetlights, park trees and planting beds, procedural building blueprint generation, resumable building batches, `/earth:city plan|start|roads|buildings|status|pause|resume|cancel`, world-state checkpoints, and automated unit tests. Remaining infrastructure work includes engineered steep-slope routes, robust grade-separated highway interchanges, transit switches/powered rail operation, vehicle/rail service behaviour, detailed station buildings, sidewalks and crosswalks, and a full terrain/biome landscaping pass. Building interiors, doors, furniture and utilities also remain incomplete. Bedrock runtime, Android performance and multiplayer behaviour remain unverified.