# Architecture

## Runtime layers

1. Bedrock content: Behavior Pack, Resource Pack, custom blocks, items, structures and visual assets.
2. Script orchestration: stable @minecraft/server modules and isolated player-facing systems.
3. World state: versioned dynamic-property persistence, validation and bounded records.
4. Player simulation: ownership, permissions, economy, construction and region activation budgets.
5. Presentation: original block textures, geometry, UI and civilisation-specific visual language.

## Player-first scale strategy

PROJECT EARTH is a multiplayer world framework. Players are the inhabitants. The baseline does not create, store, schedule, pay or simulate ambient citizens/NPC populations. No citizen entity spawning or citizen AI is part of the design.

Large worlds must remain data-driven. A region remains compact metadata until players approach it. Detailed structures and interactive systems activate within measured local budgets. Building catalogues are not equivalent to simultaneously loaded block entities.

## Current guardrails

- At most 128 retained player-region visit records.
- Player ability loop every 5 ticks; persistence every 200 ticks.
- No ambient citizen simulation.
- No mandatory external AI service.
- Server-owned authoritative state for future ownership, economy and permissions.

These are engineering starting points, not proven optimal Android/server budgets. Tune only after device and dedicated-server measurements.

## Persistence contract

World data is stored under earth:world_state as JSON with schema version 3. Schema v1 and v2 region history is migrated. Legacy settlement and citizen data is deliberately discarded during migration because ambient population simulation is no longer part of PROJECT EARTH. Unknown schemas and malformed JSON fall back to safe player-first starter metadata.

Serialized state is measured in UTF-8 bytes and saves exceeding the configured safe budget are rejected rather than overwriting the previous saved value.

## Civilisation content contract

Civilisation styles are authored as distinct content families, not recolours of one generic building set. Each family defines a visual grammar, material palette, block families, architectural modules, public-space rules, infrastructure and district patterns. Shared systems such as ownership, permissions, economy and roads remain style-neutral.

## Multiplayer contract

Player identity and server authority govern ownership, transactions and permissions. Future economy features must use validated, bounded transactions and must not rely on client-only state. Offline single-player remains supported where the feature does not require multiplayer authority.

## API compatibility

The baseline manifest pins stable @minecraft/server 2.12.0 and minimum engine 1.26.70. Recheck availability against the exact Bedrock build used for release.

## Terrain boundary

A behavior/resource pack is not a replacement for Java world-generation mods or Distant Horizons. A curated natural continent may need an optional pre-generated Bedrock .mcworld, validated independently from the add-on.
