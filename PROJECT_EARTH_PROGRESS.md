# PROJECT EARTH — Progress Ledger

Last updated: 2026-12-29
Current release line: 0.3.1 — first custom material blocks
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
| Behavior Pack and Resource Pack | IMPLEMENTED | BP/RP manifests version 0.3.1 |
| Stable Script API dependency | IMPLEMENTED | @minecraft/server 2.12.0 |
| Player ability controls | IMPLEMENTED | Existing prototype; in-game test pending |
| Versioned persistent world state | IMPLEMENTED | Schema v3 |
| Schema v1/v2 migration | IMPLEMENTED | Region history retained; legacy settlement/citizen data discarded |
| Bounded player-region tracking | IMPLEMENTED | Max 128 retained records |
| Ambient citizen/NPC simulation | REMOVED | Runtime and persistence removed |
| Six civilisation style definitions | IMPLEMENTED | Data-driven style registry |
| Six original custom material textures | IMPLEMENTED | Original 32×32 PNG starter swatches |
| Six Bedrock full-cube custom blocks | IMPLEMENTED | BP block definitions use stable geometry/material/item-visual components |
| Custom block static validation | IMPLEMENTED | Identifier, component, terrain texture and PNG checks |
| Custom block automated tests | IMPLEMENTED | Node tests; CI result pending |
| In-game custom block rendering | PENDING | Requires Minecraft runtime verification |
| Android performance and visual inspection | PENDING | Not tested on device |
| Reproducible .mcaddon packaging | PENDING | CI run for 0.3.1 required |

## Civilisation content programme

| Feature | Status |
|---|---|
| Futuristic starter material | IMPLEMENTED | Composite panel swatch |
| Medieval starter material | IMPLEMENTED | Dressed masonry swatch |
| Floral starter material | IMPLEMENTED | Garden tile swatch |
| Classical starter material | IMPLEMENTED | Marble swatch |
| Coastal starter material | IMPLEMENTED | Marine timber swatch |
| Industrial starter material | IMPLEMENTED | Steel panel swatch |
| Detailed production texture catalogues | PLANNED | Starter swatches are not final material sets |
| Custom stairs, slabs, trim and facade geometry | PLANNED |
| Doors, windows, furniture and street fixtures | PLANNED |
| Reference buildings and interiors | PLANNED |
| Player property and ownership | PLANNED |
| Player-operated businesses and economy | PLANNED |
| Player employment and trade | PLANNED |
| Roads, transit and public infrastructure | PLANNED |
| Governance and civic systems | PLANNED |
| Natural continent/world layout | PLANNED |
| Android and dedicated-server runtime tests | PLANNED |

## Execution queue

1. Verify 0.3.1 CI, package and inspect the .mcaddon.
2. Install in Bedrock and inspect all six custom blocks on Android.
3. Improve material texture families based on in-game screenshots and seam checks.
4. Create tested custom geometry for architectural trim and façade modules.
5. Produce one reference building per civilisation style.
6. Implement protected, budgeted, player-triggered building placement.
7. Implement server-authoritative player property, permissions and transactions.
8. Expand roads, transport and public infrastructure.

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
