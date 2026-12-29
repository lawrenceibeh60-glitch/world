# PROJECT EARTH — Progress Ledger

Last updated: 2026-12-29
Current release line: 0.3.0 — player-first foundation
Target: Minecraft Bedrock Edition on Android, with multiplayer server support

## Status definitions

- **IMPLEMENTED** — code/assets exist in the repository.
- **AUTOMATED TESTED** — repository logic tests passed in CI.
- **STATICALLY VALIDATED** — repository and pack checks passed.
- **RUNTIME TESTED** — tested inside Minecraft.
- **ANDROID VERIFIED** — installed and exercised on a real Android Bedrock device.
- **PLANNED** — not implemented yet.
- **BLOCKED** — requires a dependency, API confirmation, asset or platform capability.

Never promote a feature to a stronger status without evidence.

## Player-first foundation

| Feature | Status | Evidence / limitation |
|---|---|---|
| Behavior Pack and Resource Pack | IMPLEMENTED | Existing BP/RP manifests |
| Stable Script API dependency | IMPLEMENTED | @minecraft/server 2.12.0 |
| Player ability controls | IMPLEMENTED | Existing prototype; in-game test pending |
| Versioned persistent world state | IMPLEMENTED | Schema v3 |
| Schema v1/v2 migration | IMPLEMENTED | Region metadata retained; legacy settlement/citizen data discarded |
| Bounded player-region tracking | IMPLEMENTED | Max 128 retained records |
| Ambient citizen/NPC simulation | REMOVED | Runtime interval and settlement persistence removed |
| Static repository validator | IMPLEMENTED | Existing npm validation |
| CI regression tests | PENDING | New migration tests committed; run required |
| Reproducible .mcaddon packaging | EXISTING | Previous 0.2.0 package verified; new version requires CI verification |

## Civilisation content programme

| Feature | Status |
|---|---|
| Futuristic style family | PLANNED |
| Medieval style family | PLANNED |
| Floral/garden style family | PLANNED |
| Classical/monumental style family | PLANNED |
| Coastal/maritime style family | PLANNED |
| Industrial/engineering style family | PLANNED |
| Original custom block families | PLANNED |
| Reference buildings and interiors | PLANNED |
| Player property and ownership | PLANNED |
| Player-operated businesses and economy | PLANNED |
| Player employment and trade | PLANNED |
| Roads, transit and public infrastructure | PLANNED |
| Governance and civic systems | PLANNED |
| Natural continent/world layout | PLANNED |
| Android and dedicated-server runtime tests | PLANNED |

## Execution queue

1. Complete CI validation of the player-first migration and remove obsolete citizen modules/tests.
2. Establish custom-block schema and verify the stable Bedrock block capabilities required.
3. Produce a quality reference build and block family for each initial civilisation style.
4. Implement protected, budgeted, player-triggered building placement.
5. Implement server-authoritative player property, permissions and transactions.
6. Expand roads, transport and public infrastructure.
7. Validate Android and dedicated-server performance before scaling.

## Non-negotiable engineering rules

- Bedrock Android first; no Java/Fabric/Forge substitution.
- No ambient civilisation NPCs or citizen simulation.
- Stable APIs in the baseline; experimental features isolated and labelled.
- Never overwrite player builds without explicit consent and safe preflight checks.
- No fake modules, empty stubs presented as complete features, or fabricated tests.
- Core systems work offline where practical; no mandatory AI API.
- Persistent data is versioned, bounded, validated and recoverable.
- Every feature has a clear status and test evidence.
- Performance budgets are measured on real Android and server hardware before defaults are raised.
