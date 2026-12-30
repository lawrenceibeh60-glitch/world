import { createCityPlan } from "./city-planner.js";
import { createRoadNetwork } from "./city-layout.js";

export const CITY_ROAD_BLOCKS_PER_TICK = 48;

export function classifyRoadSurface(samples, originY) {
 if(!Array.isArray(samples)||!Number.isInteger(originY)) return null;
 let groundY=null,waterlineY=null;
 for(const sample of samples){
  if(!sample||!Number.isInteger(sample.y)||typeof sample.typeId!=="string") continue;
  const id=sample.typeId;
  if(id.includes("water")){waterlineY=waterlineY===null?sample.y:Math.max(waterlineY,sample.y);continue;}
  if(id==="minecraft:air"||id.includes("leaves")||id==="minecraft:grass"||id==="minecraft:tall_grass"||id==="minecraft:short_grass"||id.includes("lava")) continue;
  groundY=groundY===null?sample.y:Math.max(groundY,sample.y);
 }
 if(groundY===null)return null;
 const bridge=waterlineY!==null&&waterlineY>groundY;
 return {groundY,waterlineY,bridge,deckY:bridge?waterlineY+2:groundY+1};
}
export function createRoadJob(origin, dimensionId, seed=1){
 if(!origin||![origin.x,origin.y,origin.z].every(Number.isInteger)||typeof dimensionId!=="string") return null;
 const plan=createCityPlan({x:origin.x,z:origin.z});
 const roads=createRoadNetwork(plan);
 return {schemaVersion:1,status:"running",dimensionId,origin:{x:origin.x,y:origin.y,z:origin.z},seed:seed>>>0,roadIndex:0,cellIndex:0,placed:0,skipped:0,totalRoadSegments:roads.length,startedAt:Date.now(),updatedAt:Date.now()};
}
export function getRoadJobBatch(job, limit=CITY_ROAD_BLOCKS_PER_TICK){
 if(!job||job.schemaVersion!==1||job.status!=="running") return {cells:[],done:true};
 const roads=createRoadNetwork(createCityPlan({x:job.origin.x,z:job.origin.z}));
 const cells=[]; let roadIndex=job.roadIndex,cellIndex=job.cellIndex;
 while(cells.length<limit&&roadIndex<roads.length){
  const road=roads[roadIndex],length=road.end-road.start+1,half=Math.floor(road.width/2),total=length*road.width;
  if(cellIndex>=total){roadIndex++;cellIndex=0;continue;}
  const along=Math.floor(cellIndex/road.width),across=cellIndex%road.width-half; cellIndex++;
  cells.push(road.axis==="z"?{x:road.coordinate+across,z:road.start+along,across,along,width:road.width,axis:road.axis,mode:road.mode??"street"}:{x:road.start+along,z:road.coordinate+across,across,along,width:road.width,axis:road.axis,mode:road.mode??"street"});
 }
 return {cells,next:{roadIndex,cellIndex},done:roadIndex>=roads.length};
}
export function advanceRoadJob(job,batch,placed,skipped){
 if(!job||!batch?.next) return job;
 job.roadIndex=batch.next.roadIndex;job.cellIndex=batch.next.cellIndex;
 job.placed+=placed;job.skipped+=skipped;job.updatedAt=Date.now();
 if(batch.done) job.status="completed";
 return job;
}
export function sanitiseRoadJob(candidate){
 if(!candidate||candidate.schemaVersion!==1||!["running","paused","completed","cancelled","failed"].includes(candidate.status)||
  typeof candidate.dimensionId!=="string"||!candidate.origin||![candidate.origin.x,candidate.origin.y,candidate.origin.z].every(Number.isInteger)) return null;
 return {schemaVersion:1,status:candidate.status,ownerId:typeof candidate.ownerId==="string"?candidate.ownerId.slice(0,128):"",dimensionId:candidate.dimensionId,origin:{x:candidate.origin.x,y:candidate.origin.y,z:candidate.origin.z},seed:Number.isInteger(candidate.seed)?candidate.seed>>>0:1,roadIndex:Math.max(0,Math.floor(candidate.roadIndex||0)),cellIndex:Math.max(0,Math.floor(candidate.cellIndex||0)),placed:Math.max(0,Math.floor(candidate.placed||0)),skipped:Math.max(0,Math.floor(candidate.skipped||0)),totalRoadSegments:Math.max(0,Math.floor(candidate.totalRoadSegments||0)),startedAt:Number.isFinite(candidate.startedAt)?candidate.startedAt:Date.now(),updatedAt:Date.now()};
}