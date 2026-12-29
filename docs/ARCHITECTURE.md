# Architecture

## Runtime layers

1. Bedrock content: Behavior Pack, Resource Pack, entities, items, blocks, structures and animation assets.
2. Script orchestration: stable @minecraft/server modules and isolated systems.
3. World state: versioned dynamic-property persistence, validation and bounded records.
4. Simulation: region metadata and activation budgets; detailed entities only near active players.
5. Presentation: resource-pack assets and later sovereign UI.

## Scale strategy

The long-term one-million-building ambition is a catalogue/record scale target, not a live entity count. A region remains compact data until a player approaches it. Only a controlled local area should instantiate detailed NPCs, vehicles and interactive structures.

Initial guardrails:
- At most 128 retained region-visit records.
- No population spawning in the foundation milestone.
- Ability loop every 5 ticks; persistence every 200 ticks.
- No external AI service required.

These are engineering starting points, not proven optimal Android budgets. Tune only after device measurements.

## Persistence contract

World data is stored under earth:world_state as JSON with a schema version. Invalid or unknown schemas are not interpreted as current data. The prototype safely resets unknown schemas; a future migration layer must preserve backups before migrating.

## API compatibility

The baseline manifest pins stable @minecraft/server 2.12.0. Recheck availability against the exact Bedrock build used for release. No beta module is currently required.

## Terrain boundary

A behavior/resource pack is not a replacement for Java world-generation mods or Distant Horizons. A curated natural continent may need an optional pre-generated Bedrock .mcworld, validated independently from the add-on.
