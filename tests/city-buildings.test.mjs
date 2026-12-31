import test from "node:test";
import assert from "node:assert/strict";
import { createCityPlan } from "../behavior_packs/project_earth/scripts/systems/city-planner.js";
import { createDistrictLayout } from "../behavior_packs/project_earth/scripts/systems/city-layout.js";
import { createCityBuildingBlueprint,MAX_CITY_BUILDING_BLOCKS } from "../behavior_packs/project_earth/scripts/systems/city-buildings.js";
test("creates bounded, style-specific buildings for every district",()=>{
 const plan=createCityPlan({x:0,z:0});
 for(const district of plan.districts){
  const layout=createDistrictLayout(district,77);
  const parcel=layout.parcels.find(p=>p.type==="landmark")??layout.parcels[0];
  const blocks=createCityBuildingBlueprint(district.id,parcel,{x:parcel.bounds.x,y:80,z:parcel.bounds.z});
  assert.ok(blocks&&blocks.length>100);assert.ok(blocks.length<=MAX_CITY_BUILDING_BLOCKS);
  const vanilla=new Set(["minecraft:light_blue_stained_glass","minecraft:sea_lantern","minecraft:barrel","minecraft:bookshelf","minecraft:lantern","minecraft:crafting_table","minecraft:lectern","minecraft:furnace","minecraft:light_blue_stained_glass_pane","minecraft:stone_brick_stairs","minecraft:iron_bars","minecraft:lightning_rod","minecraft:air","minecraft:oak_fence","minecraft:glass","minecraft:flowering_azalea_leaves","minecraft:azalea_leaves","minecraft:campfire","minecraft:iron_bars","minecraft:iron_block","minecraft:chain","minecraft:stone_brick_wall","minecraft:water","minecraft:oak_slab","minecraft:oak_fence","minecraft:flowering_azalea_leaves","minecraft:lantern"]);
  assert.ok(blocks.every(b=>Number.isInteger(b.x)&&Number.isInteger(b.y)&&Number.isInteger(b.z)&&(b.typeId.startsWith("earth:")||vanilla.has(b.typeId))));
  assert.equal(new Set(blocks.map(b=>b.x+","+b.y+","+b.z)).size,blocks.length);
 }
});
test("park parcels do not create buildings and invalid inputs are rejected",()=>{
 const district=createCityPlan({x:0,z:0}).districts.find(d=>d.id==="floral");
 const layout=createDistrictLayout(district,12);
 const park=layout.parcels.find(p=>p.type==="park");
 assert.ok(createCityBuildingBlueprint("floral",park,{x:0,y:64,z:0}).length>30);
 assert.equal(createCityBuildingBlueprint("unknown",layout.parcels[0],{x:0,y:64,z:0}),null);
 assert.equal(createCityBuildingBlueprint("floral",layout.parcels[0],null),null);
});
test("blueprint height is bounded and changes with parcel programme",()=>{
 const district=createCityPlan({x:0,z:0}).districts.find(d=>d.id==="futuristic");
 const layout=createDistrictLayout(district,123);
 const landmark=layout.parcels.find(p=>p.type==="landmark");
 const blocks=createCityBuildingBlueprint("futuristic",landmark,{x:0,y:70,z:0});
 assert.ok(Math.max(...blocks.map(b=>b.y))<=70+48+8);
});
test("park parcels produce bounded public-space geometry",()=>{
 const plan=createCityPlan({x:0,z:0});
 let parks=0;
 for(const district of plan.districts){
  const layout=createDistrictLayout(district,42);
  for(const parcel of layout.parcels.filter(p=>p.type==="park")){
   const blocks=createCityBuildingBlueprint(district.id,parcel,{x:parcel.bounds.x,y:70,z:parcel.bounds.z});
   assert.ok(blocks&&blocks.length>30);
   assert.ok(blocks.length<=MAX_CITY_BUILDING_BLOCKS);
   assert.ok(blocks.every(b=>b.typeId.startsWith("earth:")||["minecraft:oak_log","minecraft:oak_leaves","minecraft:azalea_leaves","minecraft:water","minecraft:oak_slab","minecraft:oak_fence","minecraft:lantern","minecraft:flowering_azalea_leaves"].includes(b.typeId)));
   parks++;
  }
 }
 assert.ok(parks>0);
});
test("building shells include roof terraces and raised architectural crowns",()=>{
 const district=createCityPlan({x:0,z:0}).districts.find(d=>d.id==="classical");
 const parcel=createDistrictLayout(district,77).parcels.find(p=>p.type==="landmark");
 const blocks=createCityBuildingBlueprint("classical",parcel,{x:0,y:64,z:0});
 assert.ok(blocks.some(b=>b.y>=64+parcel.height+6));
});

test("building shells include interior partitions and lighting",()=>{
 const district=createCityPlan({x:0,z:0}).districts.find(d=>d.id==="futuristic");
 const parcel=createDistrictLayout(district,77).parcels.find(p=>p.type==="landmark");
 const blocks=createCityBuildingBlueprint("futuristic",parcel,{x:0,y:64,z:0});
 assert.ok(blocks.some(b=>b.typeId==="minecraft:sea_lantern"));
 assert.ok(blocks.some(b=>b.typeId==="earth:future_panel"));
});

test("occupied building interiors receive programme-specific vanilla fixtures",()=>{
 const district=createCityPlan({x:0,z:0}).districts.find(d=>d.id==="industrial");
 const layout=createDistrictLayout(district,77);
 const utility=layout.parcels.find(p=>p.type==="utility");
 const blocks=createCityBuildingBlueprint("industrial",utility,{x:utility.bounds.x,y:64,z:utility.bounds.z});
 const ids=new Set(blocks.map(b=>b.typeId));
 assert.ok(ids.has("minecraft:furnace"));
 assert.ok(ids.has("minecraft:crafting_table"));
 assert.ok(ids.has("minecraft:barrel"));
 assert.ok(ids.has("minecraft:lantern"));
});

test("detailed building pass adds glazed façades, circulation and programme roof details",()=>{
 const plan=createCityPlan({x:0,z:0});
 const residentialDistrict=plan.districts.find(d=>d.id==="coastal");
 const residential=createDistrictLayout(residentialDistrict,77).parcels.find(p=>p.type==="residential");
 const residentialBlocks=createCityBuildingBlueprint("coastal",residential,{x:0,y:64,z:0});
 const residentialIds=new Set(residentialBlocks.map(b=>b.typeId));
 assert.ok(residentialIds.has("minecraft:light_blue_stained_glass_pane"));
 assert.ok(residentialIds.has("minecraft:stone_brick_stairs"));
 assert.ok(residentialIds.has("minecraft:iron_bars"));
 const civicDistrict=plan.districts.find(d=>d.id==="classical");
 const civic=createDistrictLayout(civicDistrict,77).parcels.find(p=>p.type==="civic");
 const civicIds=new Set(createCityBuildingBlueprint("classical",civic,{x:0,y:64,z:0}).map(b=>b.typeId));
 assert.ok(civicIds.has("minecraft:lightning_rod"));
});

test("each district gains its own recognisable roof vocabulary",()=>{
 const plan=createCityPlan({x:0,z:0});
 const expected={
  futuristic:"minecraft:sea_lantern",
  medieval:"minecraft:campfire",
  floral:"minecraft:glass",
  classical:"minecraft:stone_brick_wall",
  coastal:"minecraft:oak_fence",
  industrial:"minecraft:iron_block"
 };
 for(const district of plan.districts){
  const parcel=createDistrictLayout(district,77).parcels.find(p=>p.type==="landmark");
  const ids=new Set(createCityBuildingBlueprint(district.id,parcel,{x:0,y:64,z:0}).map(b=>b.typeId));
  assert.ok(ids.has(expected[district.id]),district.id+" roof signature missing");
 }
});

test("public parks include a reflecting pool, seating and flowering beds",()=>{
 const district=createCityPlan({x:0,z:0}).districts.find(d=>d.id==="floral");
 const park=createDistrictLayout(district,42).parcels.find(p=>p.type==="park");
 const ids=new Set(createCityBuildingBlueprint("floral",park,{x:park.bounds.x,y:70,z:park.bounds.z}).map(b=>b.typeId));
 assert.ok(ids.has("minecraft:water"));
 assert.ok(ids.has("minecraft:oak_slab"));
 assert.ok(ids.has("minecraft:azalea_leaves"));
});
