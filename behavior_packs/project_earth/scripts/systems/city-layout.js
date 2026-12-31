export const ROAD_TYPES = Object.freeze({ boulevard: 7, avenue: 5, street: 3, transit: 5 });
export const PARCEL_TYPES = Object.freeze(["landmark","civic","residential","commercial","park","utility"]);
const DISTRICT_PROGRAMS = Object.freeze({
  futuristic: ["landmark","civic","commercial","residential","park","utility"],
  medieval: ["landmark","civic","commercial","residential","park"],
  floral: ["landmark","civic","residential","park","park","utility"],
  classical: ["landmark","civic","commercial","residential","park"],
  coastal: ["landmark","civic","commercial","residential","park","utility"],
  industrial: ["landmark","utility","commercial","residential","park","utility"]
});
function hash(seed, x, z, district) {
  let h = (seed ^ Math.imul(x, 0x45d9f3b) ^ Math.imul(z, 0x119de1f3)) >>> 0;
  for (let i=0;i<district.length;i++) h = Math.imul(h ^ district.charCodeAt(i), 16777619) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d) >>> 0; h ^= h >>> 15;
  return h >>> 0;
}
function rect(x,z,width,depth){return Object.freeze({x,z,width,depth});}
export function createDistrictLayout(district, seed=1, blockSize=32){
  if(!district||!district.bounds||!DISTRICT_PROGRAMS[district.id]) return null;
  const size=Math.max(16,Math.min(32,Math.floor(blockSize/8)*8));
  const b=district.bounds, inset=20, parcels=[];
  const startX=b.minX+inset, startZ=b.minZ+inset;
  const cols=Math.floor((b.width-inset*2)/size)+1, rows=Math.floor((b.depth-inset*2)/size)+1;
  const program=DISTRICT_PROGRAMS[district.id];
  for(let rz=0;rz<rows;rz++) for(let cx=0;cx<cols;cx++){
    if(cx===Math.floor(cols/2)||rz===Math.floor(rows/2)) continue;
    const x=startX+cx*size,z=startZ+rz*size;
    const edge=cx===0||rz===0||cx===cols-1||rz===rows-1;
    const h=hash(seed,cx,rz,district.id);
    let type=program[h%program.length];
    if((cx===1&&rz===1)||h%41===0) type="landmark";
    if(type==="park"&&edge&&h%3===0) type="park";
    const height=type==="landmark"?(district.id==="futuristic"?48:district.id==="classical"?32:district.id==="medieval"?28:district.id==="industrial"?24:20):type==="residential"?12+(h%13):type==="commercial"?16+(h%17):type==="civic"?18+(h%12):type==="utility"?10+(h%9):0;
    parcels.push(Object.freeze({id:district.id+"-"+cx+"-"+rz,districtId:district.id,gridX:cx,gridZ:rz,type,bounds:rect(x,z,size-8,size-8),height,variant:h%6,seed:h}));
  }
  return Object.freeze({districtId:district.id,blockSize:size,columns:cols,rows,parcels:Object.freeze(parcels)});
}
export function createRoadNetwork(plan){
  if(!plan?.districts||plan.districts.length!==6) return null;
  const roads=[];
  for(const district of plan.districts){
    const b=district.bounds, step=32;
    for(let x=b.minX+16;x<=b.maxX-16;x+=step) roads.push(Object.freeze({districtId:district.id,axis:"z",coordinate:x,start:b.minZ+8,end:b.maxZ-8,width:x===district.centre.x?ROAD_TYPES.avenue:ROAD_TYPES.street}));
    for(let z=b.minZ+16;z<=b.maxZ-16;z+=step) roads.push(Object.freeze({districtId:district.id,axis:"x",coordinate:z,start:b.minX+8,end:b.maxX-8,width:z===district.centre.z?ROAD_TYPES.avenue:ROAD_TYPES.street}));
    roads.push(Object.freeze({districtId:district.id,axis:"z",coordinate:district.centre.x,start:b.minZ+8,end:b.maxZ-8,width:ROAD_TYPES.boulevard}));
    roads.push(Object.freeze({districtId:district.id,axis:"x",coordinate:district.centre.z,start:b.minX+8,end:b.maxX-8,width:ROAD_TYPES.boulevard}));
  }
  for(const corridor of plan.corridors){
    const b=corridor.bounds;
    if(corridor.id.startsWith("north-south")) {
      const centre=b.minX+Math.floor(b.width/2);
      roads.push(Object.freeze({districtId:"metropolitan",axis:"z",coordinate:centre-5,start:b.minZ,end:b.maxZ,width:ROAD_TYPES.boulevard,mode:"boulevard"}));
      roads.push(Object.freeze({districtId:"metropolitan",axis:"z",coordinate:centre+5,start:b.minZ,end:b.maxZ,width:ROAD_TYPES.transit,mode:"transit"}));
    } else {
      const centre=b.minZ+Math.floor(b.depth/2);
      roads.push(Object.freeze({districtId:"metropolitan",axis:"x",coordinate:centre-5,start:b.minX,end:b.maxX,width:ROAD_TYPES.boulevard,mode:"boulevard"}));
      roads.push(Object.freeze({districtId:"metropolitan",axis:"x",coordinate:centre+5,start:b.minX,end:b.maxX,width:ROAD_TYPES.transit,mode:"transit"}));
    }
  }
  return Object.freeze(roads);
}
export function summariseCityLayout(plan, seed=1){
  if(!plan?.districts||plan.districts.length!==6) return null;
  const districts=plan.districts.map(d=>{const layout=createDistrictLayout(d,seed);return Object.freeze({id:d.id,parcelCount:layout.parcels.length,counts:Object.freeze(Object.fromEntries(PARCEL_TYPES.map(t=>[t,layout.parcels.filter(p=>p.type===t).length])))});});
  const roads=createRoadNetwork(plan);
  return Object.freeze({districts:Object.freeze(districts),roadSegments:roads.length,totalParcels:districts.reduce((n,d)=>n+d.parcelCount,0)});
}