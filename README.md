# PROJECT EARTH
## The Living Civilisation — Sovereign Edition

PROJECT EARTH is a large-scale **Minecraft Bedrock Edition for Android** civilisation simulation and sovereign gameplay add-on.

> The master specification defines the full ambition; the progress ledger defines what is actually implemented and verified. Planned features must never be presented as complete.

## Current milestone: 0.2.0 — First settlement simulation

- Behavior Pack and Resource Pack manifests.
- Stable Script API entry point using @minecraft/server 2.12.0.
- Versioned world-state schema v2 with v1 migration.
- Bounded region tracking and settlement persistence.
- Crownfield: first data-driven settlement record with five building records, two road connections and four citizen records.
- Citizen daily activity and destination simulation.
- Small daily production/payroll ledger with bounded treasury and wallets.
- Automated validation and regression tests.
- Deterministic .mcaddon packaging in CI.

**Important boundary:** Crownfield is currently a data simulation. The buildings, roads and citizens are not yet physically placed/spawned in the Minecraft world. There is no pathfinding, traffic, inventory trading or full economy yet.

## Target platform

- Minecraft Bedrock Edition on Android.
- Stable Script API only in the baseline.
- No Java/Fabric/Forge code.
- No mandatory network services or AI APIs.
- No assumption that Java Distant Horizons or Java world-generation APIs exist on Bedrock.

## Development

Requirements: Node.js 20+ for validation/tests; Python 3 for packaging.

```bash
npm test
python3 tools/package_addon.py
```

The validator checks repository JSON and pack structure. Automated tests exercise the data simulation and persistence logic. The packager creates Behavior Pack and Resource Pack .mcpack files and combines them into a .mcaddon. None of these tools emulates Minecraft or proves Android runtime compatibility.

## Temporary prototype controls

- Feather: toggle flight assistance.
- Sugar: toggle forward speed assistance.
- Amethyst Shard: toggle a defensive aura prototype.

These are temporary developer controls, not the final sovereign UI.

## Project status

See PROJECT_EARTH_PROGRESS.md, docs/ARCHITECTURE.md, docs/CIVILISATION_SIMULATION.md and docs/ANDROID_TESTING.md.
