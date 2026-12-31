import test from "node:test";
import assert from "node:assert/strict";
import { createRoadJob,getRoadJobBatch,advanceRoadJob,sanitiseRoadJob,classifyRoadSurface,CITY_ROAD_BLOCKS_PER_TICK } from "../behavior_packs/project_earth/scripts/systems/city-engine.js";
test("road jobs are deterministic, bounded and resumable",()=>{
 const job=createRoadJob({x:100,y:70,z:-100},"minecraft:overworld",42);
 assert.ok(job);assert.equal(job.status,"running");
 const a=getRoadJobBatch(job,17),b=getRoadJobBatch(job,17);
 assert.deepEqual(a,b);assert.equal(a.cells.length,17);
 assert.ok(a.cells.every(c=>Number.isInteger(c.x)&&Number.isInteger(c.z)));
 advanceRoadJob(job,a,12,5);
 assert.equal(job.placed,12);assert.equal(job.skipped,5);
 assert.equal(job.roadIndex,a.next.roadIndex);assert.equal(job.cellIndex,a.next.cellIndex);
});
test("default per-tick work remains bounded",()=>{
 const job=createRoadJob({x:0,y:64,z:0},"minecraft:overworld");
 const batch=getRoadJobBatch(job);
 assert.equal(batch.cells.length,CITY_ROAD_BLOCKS_PER_TICK);
});
test("completed job state sanitises and malformed state is rejected",()=>{
 const job=createRoadJob({x:0,y:64,z:0},"minecraft:overworld");
 const clean=sanitiseRoadJob(job);assert.equal(clean.status,"running");
 assert.equal(sanitiseRoadJob({status:"running"}),null);
 job.status="completed";assert.equal(sanitiseRoadJob(job).status,"completed");
});
test("road surface classifier raises bridge decks above water and follows dry terrain",()=>{
 const dry=classifyRoadSurface([{y:80,typeId:"minecraft:air"},{y:70,typeId:"minecraft:grass_block"},{y:69,typeId:"minecraft:dirt"}],70);
 assert.deepEqual(dry,{groundY:70,waterlineY:null,bridge:false,tunnel:false,deckY:71});
 const wet=classifyRoadSurface([{y:80,typeId:"minecraft:air"},{y:74,typeId:"minecraft:water"},{y:73,typeId:"minecraft:water"},{y:65,typeId:"minecraft:stone"}],70);
 assert.deepEqual(wet,{groundY:65,waterlineY:74,bridge:true,deckY:76,tunnel:false});
 const tunnel=classifyRoadSurface([
  {y:90,typeId:"minecraft:air"},{y:80,typeId:"minecraft:stone"},
  {y:73,typeId:"minecraft:stone"},{y:72,typeId:"minecraft:stone"},
  {y:71,typeId:"minecraft:stone"},{y:70,typeId:"minecraft:stone"}
 ],70);
 assert.deepEqual(tunnel,{groundY:80,waterlineY:null,bridge:false,tunnel:true,deckY:70});
});
test("road cells retain axis metadata for correctly aligned rail corridors",()=>{
 const job=createRoadJob({x:0,y:64,z:0},"minecraft:overworld",7);
 const batch=getRoadJobBatch(job,200000);
 const transit=batch.cells.filter(cell=>cell.mode==="transit");
 assert.ok(transit.length>0);
 assert.ok(transit.every(cell=>cell.axis==="x"||cell.axis==="z"));
});

test("non-transit road cells reserve two-block sidewalks on both sides",()=>{
 const job=createRoadJob({x:0,y:64,z:0},"minecraft:overworld",11);
 const batch=getRoadJobBatch(job,1);
 const cell=batch.cells[0];
 assert.equal(cell.roadwayWidth,3);
 assert.equal(cell.width,7);
});
