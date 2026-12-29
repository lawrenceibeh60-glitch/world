import test from "node:test";
import assert from "node:assert/strict";
import {
  STARTER_SETTLEMENT,
  advanceSettlement,
  createStarterSettlement,
  getCitizenActivity,
  getSettlementSummary,
  validateSettlement
} from "../behavior_packs/project_earth/scripts/systems/civilisation.js";

test("starter settlement has valid references and bounded population", () => {
  const settlement = validateSettlement(createStarterSettlement());
  assert.ok(settlement);
  assert.equal(settlement.citizens.length, 4);
  assert.ok(settlement.citizens.every((c) => settlement.buildings.some((b) => b.id === c.homeId)));
});

test("invalid citizen building references are rejected", () => {
  const broken = createStarterSettlement();
  broken.citizens[0].workId = "missing-building";
  assert.equal(validateSettlement(broken), null);
});

test("citizen daily routine changes by game hour", () => {
  assert.equal(getCitizenActivity(2), "home");
  assert.equal(getCitizenActivity(9), "work");
  assert.equal(getCitizenActivity(19), "leisure");
  assert.equal(getCitizenActivity(23), "home");
});

test("payroll is applied once per game day and bounded by treasury", () => {
  const settlement = createStarterSettlement();
  const first = advanceSettlement(settlement, 9, 0, 1000);
  assert.equal(first.ok, true);
  assert.equal(first.settlement.metrics.payrollEvents, 1);
  assert.equal(first.settlement.treasury, 12015);
  assert.equal(first.settlement.metrics.revenueGenerated, 74);
  assert.equal(first.settlement.metrics.payrollPaid, 59);
  const second = advanceSettlement(first.settlement, 10, 0, 1100);
  assert.equal(second.settlement.metrics.payrollEvents, 1);
  assert.equal(second.settlement.treasury, 12015);
  const nextDay = advanceSettlement(second.settlement, 9, 1, 25000);
  assert.equal(nextDay.settlement.metrics.payrollEvents, 2);
});

test("summary is derived from validated settlement data", () => {
  const summary = getSettlementSummary(STARTER_SETTLEMENT);
  assert.deepEqual(
    { population: summary.population, buildings: summary.buildings, roads: summary.roads },
    { population: 4, buildings: 5, roads: 2 }
  );
});

test("time cannot move backwards", () => {
  const settlement = createStarterSettlement();
  const first = advanceSettlement(settlement, 8, 0, 2000);
  const result = advanceSettlement(first.settlement, 8, 0, 1000);
  assert.equal(result.ok, false);
});


test("settlements above the citizen budget are rejected", () => {
  const settlement = createStarterSettlement();
  settlement.citizens = Array.from({ length: 65 }, (_, index) => ({
    id: "citizen-" + String(index).padStart(3, "0"),
    name: "Citizen " + index,
    role: "farmer",
    homeId: "north-homes",
    workId: "farmstead",
    wallet: 0
  }));
  assert.equal(validateSettlement(settlement), null);
});

test("daily payroll cannot create money when production and treasury are zero", () => {
  const settlement = createStarterSettlement();
  settlement.treasury = 0;
  for (const citizen of settlement.citizens) citizen.role = "administrator";
  const result = advanceSettlement(settlement, 9, 0, 500);
  assert.equal(result.ok, true);
  assert.equal(result.settlement.treasury, 0);
  assert.equal(result.settlement.metrics.payrollPaid, 0);
  assert.ok(result.settlement.citizens.every((citizen) => citizen.wallet <= 80));
});
