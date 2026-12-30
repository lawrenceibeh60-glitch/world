# PROJECT EARTH — Progress Ledger

Last updated: 2026-12-30
Current release line: 0.3.2 — RGBA texture repair, player-first foundation, architectural materials and property foundation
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
| Versioned persistent world state | IMPLEMENTED | Schema v4 |
| Schema v1/v2 migration | IMPLEMENTED | Region history retained; legacy settlement/citizen data discarded |
| Bounded player-region tracking | IMPLEMENTED | Max 128 retained records |
| Player-owned land claims | IMPLEMENTED | 16×16 chunk-aligned plots; max 96 claims per world and 6 per player |
| Build/break protection | IMPLEMENTED | Server-side before-event cancellation for untrusted players |
| Trusted plot builders | IMPLEMENTED | Owner-managed online-player trust list; max 12 per plot |
| Property persistence | IMPLEMENTED | Schema v4; bounded and sanitised claim records |
| Ambient citizen/NPC simulation | REMOVED | Runtime and persistence removed |
| Six civilisation style definitions | IMPLEMENTED | Data-driven style registry |
| Six original 64×64 material textures | IMPLEMENTED | Original pixel-art tiles; in-game seam and lighting review pending |
| Six Bedrock full-cube custom blocks | IMPLEMENTED | Stable full-block geometry/material/item-visual definitions |
| Six style-matched half-slab prototypes | IMPLEMENTED | Shared custom geometry, top/bottom placement trait, collision and selection boxes |
| Six style-matched architectural columns | IMPLEMENTED | Shared ornamental column geometry, style texture and matching collision/selection bounds |
| Six style-matched architectural beams | IMPLEMENTED | Shared horizontal beam geometry, style texture and matching collision/selection bounds |
| Six style-matched cornice/trim blocks | IMPLEMENTED | Shared shallow horizontal trim geometry; runtime placement and visual review pending |
| Six style-matched pedestal blocks | IMPLEMENTED | Shared stepped pedestal geometry; runtime placement and visual review pending |
| Custom block static validation | STATICALLY VALIDATED | PNG signature/dimensions, block JSON, geometry, traits, texture references and localization |
| Automated validation and packaging | AUTOMATED TESTED | GitHub Actions run #59 passed |
| .mcaddon artifact | GENERATED | Run #59 artifact uploaded; package not independently installed/inspected |
| In-game custom block rendering | PENDING | Requires Minecraft runtime verification |
| Android performance and visual inspection | PENDING | Not tested on device |

## Civilisation content programme

| Feature | Status |
|---|---|
| Six distinct starter material identities | IMPLEMENTED |
| Full cubes and matching half slabs | IMPLEMENTED |
| Detailed expanded production texture catalogues | PLANNED |
| Stairs, wall mouldings and façade geometry | PLANNED |
| Doors, windows, furniture and street fixtures | PLANNED |
| Six reference buildings and interiors | PLANNED |
| Protected player-triggered building placement | PARTIALLY IMPLEMENTED | Property protection foundation is live; protected blueprint placement remains planned |
| Player property and ownership | IMPLEMENTED | Chunk-aligned owner claims, build protection and trusted builders; in-game test pending |
| Player-operated businesses and economy | PLANNED |
| Player employment and trade | PLANNED |
| Roads, transit and public infrastructure | AUTOMATED TESTED | Six-district roads, sidewalks, zebra crossings, bridge decks, natural-rock tunnels, rail guideways, platforms and lighting; no powered service or vehicles |
| Governance and civic systems | PLANNED |
| Natural continent/world layout | PLANNED |
| Android and dedicated-server runtime tests | PLANNED |

## Execution queue

1. Install the current .mcaddon in Bedrock and inspect all six materials and twenty-four block entries on Android.
2. Fix any import, rendering, collision, selection, inventory or chunk-reload issues found in runtime tests.
3. Install and verify the twenty-four column, beam, cornice and pedestal blocks on Android; then add tested stairs, windows and façade modules using the same six style identities.
4. Produce one detailed reference building per civilisation style.
5. Implement protected, budgeted, player-triggered building placement.
6. Implement server-authoritative player property, permissions and transactions.
7. Expand roads, transport and public infrastructure.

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


## 0.3.2 texture integrity repair

| Feature | Status | Evidence / limitation |
|---|---|---|
| Six material textures converted to 64×64 RGBA true-colour PNG | IMPLEMENTED | Six opaque RGBA assets; indexed palette encoding removed |
| Damaged floral texture checksum repaired | IMPLEMENTED | New PNG generated with valid chunk CRCs and complete image stream |
| PNG validation strengthened | IMPLEMENTED | Validator checks chunk boundaries, CRCs, IEND, dimensions, 8-bit RGBA format and zlib image-data decode |
| Texture rendering in Minecraft Android | PENDING | Must still be confirmed in the target Bedrock runtime; CI cannot render the game |


## Full metropolitan generation command

- `/earth:city start` — starts road/transit foundations and all six city building passes together, using one deterministic seed and the player current location as the metropolitan origin.
- `/earth:city status` — reports each pass independently, including placed/skipped positions and building parcel progress.
- `/earth:city pause`, `/earth:city resume`, `/earth:city cancel` — controls both active passes.
- Generation is incremental and chunk-dependent. Bedrock does not provide this script with a safe general-purpose mechanism to keep the entire distant metropolis force-loaded. Travel near the next construction area; if a pass pauses because a chunk is unloaded, move near that area and resume. This is not a one-command instant map fill.
