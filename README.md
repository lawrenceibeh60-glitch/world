# PROJECT EARTH
## Player-First Civilisation Platform

PROJECT EARTH is a large-scale **Minecraft Bedrock Edition for Android** civilisation add-on designed for multiplayer worlds and servers.

Players are the inhabitants. PROJECT EARTH does not simulate ambient citizens, citizen schedules, NPC wages or NPC social populations. Civilisation is driven by player-owned homes, businesses, communities, infrastructure, trade and governance.

## Current milestone: 0.3.1 — player-first foundation and architectural materials

- Stable Script API entry point using @minecraft/server 2.12.0.
- Player-owned 16×16 plot claims with server-side build/break protection, owner-only release, and per-plot trusted builders.
- In-game property commands: `/earth:plot claim`, `/earth:plot unclaim`, `/earth:plot info`, `/earth:plot trust <playerName>`, and `/earth:plot untrust <playerName>` using Bedrock's native custom-command registry.
- Four style-specific 9×9 structure blueprints (pavilion, house, shop and civic hall) across all six civilisation styles via `/earth:build <style> <structure>`; builds require owner/trusted access to a claimed plot, preflight every target block, reject occupied space, and place in bounded batches.
- Versioned world-state schema v4 with legacy citizen simulation data removed.
- Six data-driven civilisation style identities.
- Six original 64×64 pixel-art material textures.
- Six Bedrock full-cube custom blocks and six matching half-slab prototypes.
- Six style-matched ornamental column blocks and six horizontal beam blocks.
- Six shallow cornice/trim blocks and six stepped pedestal blocks.
- Slabs use a shared custom geometry model and top/bottom placement trait.
- Static validation checks pack JSON, block definitions, geometry, localization and texture PNGs.
- GitHub Actions validates, tests and packages the .mcaddon.

The current assets are an initial architectural kit, not finished cities. Slabs do not merge into double slabs. Columns, beams, cornices and pedestals use shared geometry with style-specific materials; placement, collision and visual quality still require in-game review. In-game and Android runtime verification is still pending.

Example build commands:\n\n```text\n/earth:build classical house\n/earth:build coastal shop\n/earth:build futuristic hall\n/earth:build medieval pavilion\n```\n\nThe current house/shop/hall forms are structural shells using the existing block kit. Entrances and selected house window openings are left clear; doors, glass, interiors, furniture and utility blocks are not yet implemented.\n\n## Metropolitan city generation foundation

- A deterministic six-city metropolitan footprint planner is now implemented in `scripts/systems/city-planner.js`.
- The six distinct city districts are planned as a connected 3-by-2 region with dedicated connection corridors and reserved transit width.
- The default ground footprint exceeds 100,000 blocks; district dimensions can be scaled up within bounded planner limits.
- This is currently a planning subsystem, not a finished city builder. Terrain survey, road/transit routing, parcel generation, detailed buildings, landscaping, persistence, resumable placement and the `/earth:city` command remain to be implemented.
- See `docs/CITY_GENERATION_ARCHITECTURE.md` for the generation architecture and safety/performance rules.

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
