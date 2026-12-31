import { createCityPlan } from "./city-planner.js";
import { createDistrictLayout } from "./city-layout.js";
import { createCityBuildingBlueprint } from "./city-buildings.js";

export const CITY_BUILDING_BLOCKS_PER_TICK = 48;

export function createCityBuildingJob(origin, dimensionId, ownerId, seed=1) {
  if (!origin || ![origin.x,origin.y,origin.z].every(Number.isInteger) ||
      typeof dimensionId !== "string" || typeof ownerId !== "string") return null;
  return { schemaVersion:1, status:"running", dimensionId, ownerId:ownerId.slice(0,128),
    origin:{x:origin.x,y:origin.y,z:origin.z}, seed:seed>>>0,
    districtIndex:0, parcelIndex:0, blockIndex:0, placed:0, skipped:0,
    completedParcels:0, totalParcels:buildingParcels({origin,seed:seed>>>0}).length, startedAt:Date.now(), updatedAt:Date.now() };
}

let parcelCacheKey = "";
let parcelCache = [];
let blueprintCacheKey = "";
let blueprintCache = null;

function buildingParcels(job) {
  const key=[job.dimensionId,job.origin.x,job.origin.z,job.seed].join(":");
  if (key===parcelCacheKey) return parcelCache;
  const plan=createCityPlan({x:job.origin.x,z:job.origin.z});
  const all=[];
  for (const district of plan.districts) {
    const layout=createDistrictLayout(district,job.seed);
    for (const parcel of layout.parcels) all.push({districtId:district.id,parcel});
  }
  // Build parcels nearest the start first; later parcels remain resumable as players travel.
  all.sort((a,b)=>{
    const ax=a.parcel.bounds.x+a.parcel.bounds.width/2-job.origin.x;
    const az=a.parcel.bounds.z+a.parcel.bounds.depth/2-job.origin.z;
    const bx=b.parcel.bounds.x+b.parcel.bounds.width/2-job.origin.x;
    const bz=b.parcel.bounds.z+b.parcel.bounds.depth/2-job.origin.z;
    return (ax*ax+az*az)-(bx*bx+bz*bz);
  });
  parcelCacheKey=key;
  parcelCache=all;
  blueprintCacheKey="";
  blueprintCache=null;
  return parcelCache;
}

export function getCityBuildingBatch(job, limit=CITY_BUILDING_BLOCKS_PER_TICK) {
  if (!job || job.schemaVersion!==1 || job.status!=="running") return {blocks:[],done:true};
  const entries=buildingParcels(job);
  const blocks=[];
  let districtIndex=job.districtIndex, parcelIndex=job.parcelIndex, blockIndex=job.blockIndex;
  // Cursor is stored as a flattened parcel index to keep checkpoints compact.
  let flatIndex=districtIndex;
  let currentDistrict=0;
  while (flatIndex<entries.length && blocks.length<limit) {
    const entry=entries[flatIndex];
    const blueprintKey=[job.dimensionId,job.seed,flatIndex,job.origin.y].join(":");
    if (blueprintKey!==blueprintCacheKey) {
      blueprintCache=createCityBuildingBlueprint(entry.districtId,entry.parcel,
        {x:entry.parcel.bounds.x,y:job.origin.y,z:entry.parcel.bounds.z});
      blueprintCacheKey=blueprintKey;
    }
    const blueprint=blueprintCache;
    if (!blueprint || blueprint.length===0) {
      flatIndex++; blockIndex=0; continue;
    }
    const anchorX=entry.parcel.bounds.x+Math.floor(entry.parcel.bounds.width/2);
    const anchorZ=entry.parcel.bounds.z+Math.floor(entry.parcel.bounds.depth/2);
    while (blockIndex<blueprint.length && blocks.length<limit) {
      blocks.push({...blueprint[blockIndex++],anchorX,anchorZ});
    }
    if (blockIndex>=blueprint.length) { flatIndex++; blockIndex=0; }
  }
  return {blocks,next:{districtIndex:flatIndex,parcelIndex:0,blockIndex},done:flatIndex>=entries.length,
    processedParcels:flatIndex};
}

export function advanceCityBuildingJob(job,batch,placed,skipped) {
  if (!job || !batch?.next) return job;
  job.districtIndex=batch.next.districtIndex;
  job.parcelIndex=batch.next.parcelIndex;
  job.blockIndex=batch.next.blockIndex;
  job.placed+=placed; job.skipped+=skipped;
  job.completedParcels=batch.processedParcels;
  job.updatedAt=Date.now();
  if (batch.done) job.status="completed";
  return job;
}

export function sanitiseCityBuildingJob(candidate) {
  if (!candidate || candidate.schemaVersion!==1 ||
      !["running","paused","completed","cancelled","failed"].includes(candidate.status) ||
      typeof candidate.dimensionId!=="string" || !candidate.origin ||
      ![candidate.origin.x,candidate.origin.y,candidate.origin.z].every(Number.isInteger)) return null;
  return {schemaVersion:1,status:candidate.status,dimensionId:candidate.dimensionId.slice(0,64),
    ownerId:typeof candidate.ownerId==="string"?candidate.ownerId.slice(0,128):"",
    origin:{x:candidate.origin.x,y:candidate.origin.y,z:candidate.origin.z},
    seed:Number.isInteger(candidate.seed)?candidate.seed>>>0:1,
    districtIndex:Math.max(0,Math.floor(candidate.districtIndex||0)),
    parcelIndex:Math.max(0,Math.floor(candidate.parcelIndex||0)),
    blockIndex:Math.max(0,Math.floor(candidate.blockIndex||0)),
    placed:Math.max(0,Math.floor(candidate.placed||0)),
    skipped:Math.max(0,Math.floor(candidate.skipped||0)),
    completedParcels:Math.max(0,Math.floor(candidate.completedParcels||0)),
    totalParcels:Math.max(0,Math.floor(candidate.totalParcels||0)),
    startedAt:Number.isFinite(candidate.startedAt)?candidate.startedAt:Date.now(),updatedAt:Date.now()};
}
