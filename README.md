# PROJECT EARTH
## Player-First Civilisation Platform

PROJECT EARTH is a large-scale **Minecraft Bedrock Edition for Android** civilisation add-on designed for multiplayer worlds and servers.

Players are the inhabitants. PROJECT EARTH does not simulate ambient citizens, citizen schedules, NPC wages or NPC social populations. Civilisation is driven by player-owned homes, businesses, communities, infrastructure, trade and governance.

## Current milestone: 0.3.2 — texture integrity repair and player-first architectural foundation

- Stable Script API entry point using @minecraft/server 2.12.0.
- Player-owned 16×16 plot claims with server-side build/break protection, owner-only release, and per-plot trusted builders.
- In-game property commands: `/earth:plot claim`, `/earth:plot unclaim`, `/earth:plot info`, `/earth:plot trust <playerName>`, and `/earth:plot untrust <playerName>` using Bedrock's native custom-command registry.
- Four style-specific 9×9 structure blueprints (pavilion, house, shop and civic hall) across all six civilisation styles via `/earth:build <style> <structure>`; builds require owner/trusted access to a claimed plot, preflight every target block, reject occupied space, and place in bounded batches.
- Versioned world-state schema v4 with legacy citizen simulation data removed.
- Six data-driven civilisation style identities.
- Six original 64×64 pixel-art material textures encoded as opaque 8-bit RGBA PNGs; full PNG chunk CRC and image-stream decoding are checked by validation.
- Six Bedrock full-cube custom blocks and six matching half-slab prototypes.
- Six style-matched ornamental column blocks and six horizontal beam blocks.
- Six shallow cornice/trim blocks and six stepped pedestal blocks.
- Slabs use a shared custom geometry model and top/bottom placement trait.
- Static validation checks pack JSON, block definitions, geometry, localization and texture PNGs.
- GitHub Actions validates, tests and packages the .mcaddon.

The current assets are an initial architectural kit, not finished cities. Slabs do not merge into double slabs. Columns, beams, cornices and pedestals use shared geometry with style-specific materials; placement, collision and visual quality still require in-game review. In-game and Android runtime verification is still pending.

Example build commands:\n\n```text\n/earth:build classical house\n/earth:build coastal shop\n/earth:build futuristic hall\n/earth:build medieval pavilion\n```\n\nThe current house/shop/hall forms are structural shells using the existing block kit. Metropolitan building blueprints include stained-glass window panels, simple internal room dividers, open doorway gaps and interior lighting. Functional doors, detailed furniture, utilities and fully bespoke room layouts remain future work.\n\n## Metropolitan city generation foundation

- A deterministic six-city metropolitan footprint planner is now implemented in `scripts/systems/city-planner.js`.
- The six distinct city districts are planned as a connected 3-by-2 region with dedicated connection corridors and reserved transit width.
- The default ground footprint exceeds 100,000 blocks; district dimensions can be scaled up within bounded planner limits.
- This is currently a planning subsystem, not a finished city builder. Terrain survey, road/transit routing, parcel generation, detailed buildings, landscaping, persistence, resumable placement and the `/earth:city` command remain to be implemented.
- See `docs/CITY_GENERATION_ARCHITECTURE.md` for the generation architecture and safety/performance rules.

## City generation engine — first executable milestone

The first city-generation subsystem is now present in the behavior pack:

- Deterministic six-city district layout with style-specific parcel allocations for landmarks, civic buildings, homes, commerce, parks and utilities. Parcels reserve the boulevard axes and align to the internal street grid.
- Internal street grids and metropolitan boulevard corridors connecting the six district footprints.
- A procedural building-blueprint library for all six styles, with bounded shells, floor plates, facade openings, columns, beams and stepped landmark crowns. These blueprints are consumed by the resumable city-building scheduler.
- `/earth:city plan` reports the proposed metropolitan footprint and district parcel counts without changing the world.
- `/earth:city start` starts both the six-city road/transit foundation pass and the six-district building pass together. This is the main full-metropolis generation command.
- `/earth:city roads` starts a terrain-adaptive infrastructure pass. It samples nearby ground height per road cell, follows natural elevation without flattening, builds road/curb surfaces and reserved transit guideways, adds sparse streetlights, and skips occupied/claimed/unsupported cells in bounded batches.
- `/earth:city buildings` starts a separate resumable building pass using the six district-specific procedural blueprint families. It places at most 48 block positions per tick and never replaces occupied blocks.
- `/earth:city status`, `/earth:city pause`, `/earth:city resume` and `/earth:city cancel` manage both road and building jobs. Cancelling does not remove blocks already placed.
- Road and building job progress is stored in world state so it can resume after a world reload. If a required chunk is unavailable, that job pauses instead of advancing past unloaded work. Bedrock script jobs do not automatically force-load the entire metropolis: keep the active work area loaded by travelling near it, then run `/earth:city resume` after an unloaded-chunk pause.

Major infrastructure now includes terrain-following road elevations, two-block sidewalks on both sides of non-transit roads, curb/edge treatment, zebra crossings at the street grid, dashed centre markings, sparse streetlights, separate metropolitan transit corridors, axis-aligned rail track blocks, paired passenger platforms and station lighting, raised bridge decks over water with supports placed only through water, and natural-terrain tunnel sections with a three-block clearance preflight and lighting. Parks include canopy trees and planting beds. The generator does not flatten terrain and checks protected claims and occupied construction targets. It is still not a complete operating transit system: switches, powered rail service, detailed station buildings, engineered steep-slope routes and grade-separated highway interchanges remain future work. Vehicle simulation is outside the project scope. Building and road jobs pause safely when chunks are unavailable. In-game Android/server verification is still required.

Example:

```text
/earth:city plan
/earth:city start
/earth:city status
/earth:city pause
/earth:city resume
/earth:city cancel
```

See `docs/CITY_GENERATION_ARCHITECTURE.md` for the full design target and staged implementation.

## Civilisation styles

The six design families are:
- Futuristic / advanced
- Medieval / fortified
- Floral / garden / tranquil
- Classical / monumental
- Coastal / maritime
- Industrial / engineering

Each style is intended to have its own architectural language, original block families, materials, public spaces, infrastructure and detailed reference buildings. The first material blocks, slabs, columns and beams are implemented; the larger architecture and city content remain in development.

## Target platform

- Minecraft Bedrock Edition on Android, with multiplayer server support.
- Stable Script API baseline.
- No Java/Fabric/Forge code.
- No mandatory network services or AI APIs.
- No assumption that Java Distant Horizons or Java world-generation APIs exist on Bedrock.

## Development

Requirements: Node.js 20+ for validation/tests; Python 3 for packaging.

```bash
npm test
python3 tools/package_addon.py
```

Automated tests do not emulate Minecraft or prove Android/dedicated-server runtime compatibility.

## Temporary prototype controls

- Feather: toggle flight assistance.
- Sugar: toggle forward speed assistance.
- Amethyst Shard: toggle a defensive aura prototype.

These are temporary developer controls, not the final sovereign UI.

## Project status

See PROJECT_EARTH_PROGRESS.md, docs/ARCHITECTURE.md, docs/CIVILISATION_FRAMEWORK.md, docs/CUSTOM_BLOCK_STANDARD.md and docs/ANDROID_TESTING.md.


## Release 0.3.2 — texture integrity

All six material texture assets are now stored as 64×64 8-bit RGBA true-colour PNGs. The validator checks every PNG chunk checksum, file boundary, IEND marker and decoded image stream, rather than trusting only the PNG signature and dimensions. Minecraft rendering still requires Android runtime confirmation.
