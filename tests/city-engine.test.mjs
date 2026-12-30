import test from "node:test";
import assert from "node:assert/strict";
import { createRoadJob,getRoadJobBatch,advanceRoadJob,sanitiseRoadJob,CITY_ROAD_BLOCKS_PER_TICK } from "../behavior_packs/project_earth/scripts/systems/city-engine.js";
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