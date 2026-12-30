import test from "node:test";
import assert from "node:assert/strict";
import { createCityPlan } from "../behavior_packs/project_earth/scripts/systems/city-planner.js";
import { createDistrictLayout, createRoadNetwork, summariseCityLayout, PARCEL_TYPES } from "../behavior_packs/project_earth/scripts/systems/city-layout.js";

test("creates deterministic parcels with style-specific land use",()=>{
 const plan=createCityPlan({x:0,z:0});
 for(const district of plan.districts){
  const a=createDistrictLayout(district,12345),b=createDistrictLayout(district,12345);
  assert.deepEqual(a,b); assert.ok(a.parcels.length>=16);
  assert.ok(a.parcels.every(p=>PARCEL_TYPES.includes(p.type)&&p.bounds.width>0&&p.height>=0));
  assert.ok(a.parcels.some(p=>p.type==="landmark"));
 }
});
test("different seeds change parcel allocation without changing district boundaries",()=>{
 const district=createCityPlan({x:0,z:0}).districts[0];
 const a=createDistrictLayout(district,1),b=createDistrictLayout(district,2);
 assert.deepEqual(a.parcels.map(p=>p.bounds),b.parcels.map(p=>p.bounds));
 assert.notDeepEqual(a.parcels.map(p=>p.type),b.parcels.map(p=>p.type));
});
test("street network includes internal streets and primary boulevards in all six cities",()=>{
 const plan=createCityPlan({x:0,z:0}),roads=createRoadNetwork(plan);
 assert.ok(roads.length>60);
 for(const d of plan.districts) assert.ok(roads.filter(r=>r.districtId===d.id).length>=10);
 assert.ok(roads.some(r=>r.width===7));
});
test("summary accounts for all district parcels",()=>{
 const summary=summariseCityLayout(createCityPlan({x:0,z:0}),99);
 assert.equal(summary.districts.length,6);
 assert.equal(summary.totalParcels,summary.districts.reduce((n,d)=>n+d.parcelCount,0));
 assert.ok(summary.roadSegments>0);
});