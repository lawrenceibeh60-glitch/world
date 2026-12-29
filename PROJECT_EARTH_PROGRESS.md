# PROJECT EARTH — Progress Ledger

Last updated: 2026-12-29 (CI run #8 verified)
Current release line: 0.1.0 foundation
Target: Minecraft Bedrock Edition on Android

## Status definitions

- **IMPLEMENTED** — code/assets exist in the repository.
- **STATICALLY VALIDATED** — repository checks passed.
- **RUNTIME TESTED** — tested inside Minecraft.
- **ANDROID VERIFIED** — installed and exercised on a real Android Bedrock device.
- **PLANNED** — not implemented yet.
- **BLOCKED** — requires a dependency, API confirmation, asset or platform capability.

Never promote a feature to a stronger status without evidence.

## Phase 0 — Foundation

| Feature | Status | Evidence / limitation |
|---|---|---|
| Behavior Pack manifest | IMPLEMENTED | behavior_packs/project_earth/manifest.json |
| Resource Pack manifest | IMPLEMENTED | resource_packs/project_earth/manifest.json |
| Stable Script API dependency | IMPLEMENTED | @minecraft/server 2.12.0 |
| Script bootstrap and guarded intervals | IMPLEMENTED | scripts/main.js |
| Versioned persistent world state | IMPLEMENTED | systems/world-state.js; in-game test pending |
| Bounded region visit metadata | IMPLEMENTED | Max 128 records; no mass entity spawning |
| Flight/speed/aura prototype | IMPLEMENTED | Vanilla-item controls; runtime test pending |
| Static repository validator | IMPLEMENTED | npm run validate |
| CI validation and packaging workflow | STATICALLY VALIDATED | GitHub Actions run #8 passed |
| Deterministic .mcaddon packager | STATICALLY VALIDATED | CI created the .mcaddon artifact and passed archive integrity checks |
| Android install/runtime test | PLANNED | Requires real device and game build |
| Natural continent/world terrain | PLANNED | Curated geography may require a prepared .mcworld |
| Cities and settlements | PLANNED | Not implemented |
| Buildings and interiors | PLANNED | Not implemented |
| Citizen schedules and relationships | PLANNED | Not implemented |
| Economy and employment | PLANNED | Not implemented |
| Vehicles, roads, aviation and rail | PLANNED | Not implemented |
| Royal administration and UI | PLANNED | Not implemented |
| Custom models, sounds and animations | PLANNED | Not implemented |

## Execution queue

1. Keep CI green and fix every real failure.
2. Verify API compatibility against the exact target Bedrock release.
3. Add in-game diagnostics after verifying the stable UI API.
4. Build region and settlement data models with explicit budgets.
5. Prototype one complete settlement slice before scaling content.
6. Add Android tests and record device/game version, steps, results and logs.

## Non-negotiable engineering rules

- Bedrock Android only; no Java/Fabric/Forge substitution.
- Stable APIs in the baseline; experimental features isolated and labelled.
- One million buildings is a catalogue/record ambition, not a live loaded-entity target.
- No fake modules, empty stubs presented as complete features, or fabricated tests.
- Core simulation works offline.
- Persistent data is versioned, bounded, validated and recoverable.
- Every feature has a clear status and test evidence.
- Performance budgets are measured on real Android hardware before defaults are raised.
