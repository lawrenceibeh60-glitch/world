# PROJECT EARTH
## Player-First Civilisation Platform

PROJECT EARTH is a large-scale **Minecraft Bedrock Edition for Android** civilisation add-on designed for multiplayer worlds and servers.

Players are the inhabitants. PROJECT EARTH does not simulate ambient citizens, citizen schedules, NPC wages or NPC social populations. Civilisation is driven by player-owned homes, businesses, communities, infrastructure, trade and governance.

## Current milestone: 0.3.0 — Player-first foundation

- Stable Script API entry point using @minecraft/server 2.12.0.
- Versioned world-state schema v3.
- Migration from schema v1/v2 preserves region history and discards legacy settlement/citizen simulation data.
- Bounded player-region tracking.
- Existing sovereign ability prototype retained.
- Automated validation and regression tests.
- Deterministic .mcaddon packaging in CI.

The previous Crownfield citizen simulation has been removed from the runtime and persistence model. Physical cities, custom block families and the player economy are not yet implemented.

## Civilisation styles

The initial design families are:
- Futuristic / advanced
- Medieval / fortified
- Floral / garden / tranquil
- Classical / monumental
- Coastal / maritime
- Industrial / engineering

Each style is intended to have its own architectural language, original block families, materials, public spaces, infrastructure and detailed reference buildings. These are planned content families, not completed assets.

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

See PROJECT_EARTH_PROGRESS.md, docs/ARCHITECTURE.md, docs/CIVILISATION_FRAMEWORK.md and docs/ANDROID_TESTING.md.
