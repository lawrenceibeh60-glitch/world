# Architecture

## Runtime layers

1. Bedrock content: Behavior Pack, Resource Pack, entities, items, blocks, structures and animation assets.
2. Script orchestration: stable @minecraft/server modules and isolated systems.
3. World state: versioned dynamic-property persistence, validation and bounded records.
4. Simulation: region metadata and activation budgets; detailed entities only near active players.
5. Presentation: resource-pack assets and later sovereign UI.

## Scale strategy

The long-term one-million-building ambition is a catalogue/record scale target, not a live entity count. A region remains compact data until a player approaches it. Only a controlled local area should instantiate detailed NPCs, vehicles and interactive structures.

Current guardrails:
- At most 128 retained region-visit records.
- At most 16 saved settlement records.
- At most 64 citizen records per settlement.
- No citizen entity spawning in the current milestone.
- Player ability loop every 5 ticks; settlement data simulation every 100 ticks; persistence every 200 ticks.
- No external AI service required.

These are engineering starting points, not proven optimal Android budgets. Tune only after device measurements.

## Persistence contract

World data is stored under earth:world_state as JSON with schema version 2. The loader migrates schema v1 region history and seeds the first settlement. Unknown schemas and malformed JSON fall back to safe starter data. Saved settlement records are validated, de-duplicated and capped before use.

Serialized state is measured in UTF-8 bytes and saves exceeding the configured safe budget are rejected rather than overwriting the previous saved value.

## Simulation contract

Crownfield's data model is isolated in systems/civilisation.js and can be tested under Node without importing Minecraft APIs. It records citizen home/work/leisure activity, destination IDs and a small production/payroll ledger. It does not yet spawn NPCs, animate citizens, implement pathfinding, trade inventory or build the town in-world.

## API compatibility

The baseline manifest pins stable @minecraft/server 2.12.0 and minimum engine 1.26.70. Recheck availability against the exact Bedrock build used for release. The simulation reads the world's absolute tick, day and time-of-day APIs.

## Terrain boundary

A behavior/resource pack is not a replacement for Java world-generation mods or Distant Horizons. A curated natural continent may need an optional pre-generated Bedrock .mcworld, validated independently from the add-on.
