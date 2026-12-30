import test from "node:test";
import assert from "node:assert/strict";
import { createCityBuildingJob,getCityBuildingBatch,advanceCityBuildingJob,sanitiseCityBuildingJob,CITY_BUILDING_BLOCKS_PER_TICK } from "../behavior_packs/project_earth/scripts/systems/city-building-engine.js";

test("city building jobs produce deterministic bounded batches",()=>{
 const job=createCityBuildingJob({x:0,y:70,z:0},"minecraft:overworld","owner-1",1234);
 assert.ok(job);assert.equal(job.status,"running");assert.ok(job.totalParcels>0);
 const a=getCityBuildingBatch(job,31),b=getCityBuildingBatch(job,31);
 assert.deepEqual(a,b);assert.equal(a.blocks.length,31);
 assert.ok(a.blocks.every(block=>Number.isInteger(block.x)&&Number.isInteger(block.y)&&Number.isInteger(block.z)&&Number.isInteger(block.anchorX)&&Number.isInteger(block.anchorZ)&&block.typeId.startsWith("earth:")));
});

test("building cursor resumes without repeating completed blocks",()=>{
 const job=createCityBuildingJob({x:100,y:64,z:-100},"minecraft:overworld","owner-2",99);
 const first=getCityBuildingBatch(job,19);
 advanceCityBuildingJob(job,first,15,4);
 const second=getCityBuildingBatch(job,19);
 assert.notDeepEqual(first.blocks,second.blocks);
 assert.equal(second.blocks.length,19);
 assert.equal(job.placed,15);assert.equal(job.skipped,4);
});

test("building job checkpoints sanitise and malformed data is rejected",()=>{
 const job=createCityBuildingJob({x:0,y:64,z:0},"minecraft:overworld","owner",5);
 const clean=sanitiseCityBuildingJob(job);
 assert.equal(clean.status,"running");assert.equal(clean.totalParcels,job.totalParcels);
 job.status="completed";assert.equal(sanitiseCityBuildingJob(job).status,"completed");
 assert.equal(sanitiseCityBuildingJob({status:"running"}),null);
});

test("default per-tick city building budget is bounded",()=>{
 const job=createCityBuildingJob({x:0,y:64,z:0},"minecraft:overworld","owner",7);
 assert.equal(getCityBuildingBatch(job).blocks.length,CITY_BUILDING_BLOCKS_PER_TICK);
});

test("building batches retain stable parcel anchors for terrain placement",()=>{
 const job=createCityBuildingJob({x:0,y:70,z:0},"minecraft:overworld","owner-1",1234);
 const batch=getCityBuildingBatch(job,48);
 assert.ok(batch.blocks.length>0);
 const anchors=new Set(batch.blocks.map(block=>block.anchorX+","+block.anchorZ));
 assert.equal(anchors.size,1);
});
