# Crownfield — First Settlement Simulation

## Scope of this milestone

Crownfield is the first data-driven settlement simulation slice. It is intentionally a compact simulation model, not a claim that the town has already been built physically in Minecraft.

The starter dataset contains:
- Five named building records covering civic, commercial, residential, agricultural and industrial roles.
- Two road-connection records linking those building records.
- Four named citizens with assigned homes, workplaces and occupations.
- A daily activity schedule: home overnight, work during the day, leisure in the evening.
- A small treasury and a deterministic production/payroll ledger.

## Simulation model

The script reads the world's game hour and day, and the world's absolute tick count. Citizen activity and destination records are updated on a bounded 100-tick interval. The absolute world tick is used rather than server uptime so that rejoining does not reset the simulation's monotonic clock.

Daily output is assigned by occupation in this prototype:
- Farmer: 22 value units
- Merchant: 28 value units
- Craftsworker: 24 value units
- Administrator: 0 value units

Daily wages:
- Farmer: 12
- Merchant: 14
- Craftsworker: 15
- Administrator: 18

Output is credited to the settlement treasury before payroll. If the treasury cannot cover all wages, payments are proportionally reduced. Treasury and citizen wallets are bounded. This is a transparent simulation ledger, not a full item market, inventory economy or real-time trading system.

## Performance and safety boundaries

- Maximum 64 citizens per settlement record.
- Maximum 16 settlement records in saved world state.
- No citizen entities are spawned by this milestone.
- No pathfinding or vehicle simulation is performed.
- No off-screen NPC entity ticking is required.
- Persistence refuses to overwrite the previous save if the serialized UTF-8 payload exceeds its configured safe budget.

## Test coverage

Node's built-in test runner covers:
- Starter data integrity and building references.
- Invalid citizen references.
- Hour-based activity transitions.
- Once-per-day payroll and treasury bounds.
- Summary derivation.
- Monotonic tick rejection.
- Schema v1 to v2 migration.
- Malformed/unsupported save recovery.
- Save/reload persistence and oversized-save refusal.

These are automated logic tests. They do not prove Minecraft runtime behaviour or Android performance.
