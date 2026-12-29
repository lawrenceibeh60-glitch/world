# PROJECT EARTH — Progress Ledger

Last updated: 2026-12-29 (CI run #33 passed)
Current release line: 0.2.0 — first settlement simulation
Target: Minecraft Bedrock Edition on Android

## Status definitions

- **IMPLEMENTED** — code/assets exist in the repository.
- **AUTOMATED TESTED** — repository logic tests passed in CI.
- **STATICALLY VALIDATED** — repository and pack checks passed.
- **RUNTIME TESTED** — tested inside Minecraft.
- **ANDROID VERIFIED** — installed and exercised on a real Android Bedrock device.
- **PLANNED** — not implemented yet.
- **BLOCKED** — requires a dependency, API confirmation, asset or platform capability.

Never promote a feature to a stronger status without evidence.

## Phase 0 — Foundation

| Feature | Status | Evidence / limitation |
|---|---|---|
| Behavior Pack and Resource Pack | IMPLEMENTED | BP/RP manifests, version 0.2.0 |
| Stable Script API dependency | IMPLEMENTED | @minecraft/server 2.12.0 |
| Script bootstrap and guarded intervals | IMPLEMENTED | scripts/main.js |
| Versioned persistent world state | IMPLEMENTED | Schema v2; v1 migration |
| Bounded region visit metadata | IMPLEMENTED | Max 128 retained records |
| Flight/speed/aura prototype | IMPLEMENTED | Vanilla-item controls; in-game test pending |
| Static repository validator | IMPLEMENTED | npm run validate |
| Automated CI test workflow | AUTOMATED TESTED | GitHub Actions run #33: 12 tests passed, 0 failed |
| Reproducible .mcaddon packager | STATICALLY VALIDATED | GitHub Actions run #33 packaged and uploaded version 0.2.0; downloaded archive inspected |

## Phase 1 — Crownfield settlement slice

| Feature | Status | Evidence / limitation |
|---|---|---|
| Settlement data model | IMPLEMENTED | Five building records, two road links |
| Citizen records | IMPLEMENTED | Four named citizens; data-only |
| Home/work/leisure schedules | IMPLEMENTED | Game-hour activity and destination state |
| Production/payroll ledger | IMPLEMENTED | Daily role output, treasury, wages |
| Settlement persistence | IMPLEMENTED | Bounded save data, validated on load |
| Simulation regression tests | IMPLEMENTED | tests/civilisation.test.mjs |
| Persistence regression tests | IMPLEMENTED | tests/world-state.test.mjs |
| Physical buildings in Minecraft | PLANNED | Not generated or placed yet |
| Visible NPC entities and pathfinding | PLANNED | No citizen entities spawned yet |
| Inventory-based trade and full economy | PLANNED | Current ledger is an abstract prototype |

## Remaining major systems

| Feature | Status |
|---|---|
| Natural continent/world terrain | PLANNED |
| Multiple cities and settlements | PLANNED |
| Detailed buildings and interiors | PLANNED |
| Roads and functional traffic | PLANNED |
| Vehicles, aviation and rail | PLANNED |
| Citizen social relationships and advanced AI | PLANNED |
| Royal administration and custom UI | PLANNED |
| Ecosystems and public services | PLANNED |
| Android install/runtime test | PLANNED |

## Execution queue

1. Run the expanded tests and package build; fix all failures.
2. Verify the add-on in Minecraft Bedrock on Android.
3. Turn Crownfield's building records into a physically placed, coherent starter settlement.
4. Add a small visible citizen prototype with strict active-entity budgets.
5. Add real navigation and schedule-driven movement only after the entity prototype is stable.
6. Expand the economy from abstract values into bounded inventories and transactions.
7. Scale regions and settlement count only after measured Android performance.

## Non-negotiable engineering rules

- Bedrock Android only; no Java/Fabric/Forge substitution.
- Stable APIs in the baseline; experimental features isolated and labelled.
- One million buildings is a catalogue/record ambition, not a live loaded-entity target.
- No fake modules, empty stubs presented as complete features, or fabricated tests.
- Core simulation works offline.
- Persistent data is versioned, bounded, validated and recoverable.
- Every feature has a clear status and test evidence.
- Performance budgets are measured on real Android hardware before defaults are raised.
