const PALETTES=Object.freeze({
 futurist:{base:"earth:future_panel",column:"earth:future_column",beam:"earth:future_beam"},
 medieval:{base:"earth:medieval_stone",column:"earth:medieval_column",beam:"earth:medieval_beam"},
 floral:{base:"earth:floral_tile",column:"earth:floral_column",beam:"earth:floral_beam"},
 classical:{base:"earth:classical_marble",column:"earth:classical_column",beam:"earth:classical_beam"},
 coastal:{base:"earth:coastal_timber",column:"earth:coastal_column",beam:"earth:coastal_beam"},
 industrial:{base:"earth:industrial_steel",column:"earth:industrial_column",beam:"earth:industrial_beam"}
});
export const MAX_CITY_BUILDING_BLOCKS=6000;
function add(blocks,seen,x,y,z,typeId){const key=x+","+y+","+z;if(seen.has(key))return;seen.add(key);blocks.push({x,y,z,typeId});}
export function createCityBuildingBlueprint(districtId,parcel,origin){
 const style=districtId==="futuristic"?"futurist":districtId,p=PALETTES[style];
 if(!p||!parcel||!parcel.bounds||!origin||![origin.x,origin.y,origin.z].every(Number.isInteger))return null;
 if(!["landmark","civic","residential","commercial","utility"].includes(parcel.type))return null;
 const width=Math.min(16,parcel.bounds.width),depth=Math.min(16,parcel.bounds.depth),height=Math.max(8,Math.min(48,parcel.height||12));
 const blocks=[],seen=new Set(),frontZ=0;
 for(let x=0;x<width;x++)for(let z=0;z<depth;z++)add(blocks,seen,origin.x+x,origin.y,origin.z+z,p.base);
 for(let y=1;y<=height;y++){
  for(let x=0;x<width;x++)for(const z of [0,depth-1]){
   const door=parcel.type==="commercial"&&y<=3&&x>=Math.floor(width/2)-1&&x<=Math.floor(width/2);
   const window=(y%4===2)&&(x%4===1||x%4===2);
   if(!door&&!window)add(blocks,seen,origin.x+x,origin.y+y,origin.z+z,(x===0||x===width-1)?p.column:p.base);
  }
  for(let z=1;z<depth-1;z++)for(const x of [0,width-1]){
   const window=(y%4===2)&&(z%4===1||z%4===2);
   if(!window)add(blocks,seen,origin.x+x,origin.y+y,origin.z+z,p.base);
  }
  if(y%5===0&&y<height)for(let x=0;x<width;x++)for(let z=0;z<depth;z++)add(blocks,seen,origin.x+x,origin.y+y,origin.z+z,p.base);
 }
 for(let x=0;x<width;x++)for(let z=0;z<depth;z++)if(x===0||z===0||x===width-1||z===depth-1)add(blocks,seen,origin.x+x,origin.y+height+1,origin.z+z,p.beam);
 if(parcel.type==="landmark"||parcel.type==="civic"){
  const crown=Math.max(2,Math.floor(height/8));
  for(let level=1;level<=crown;level++){const inset=level*2;if(width-2*inset<4||depth-2*inset<4)break;
   for(let x=inset;x<width-inset;x++)for(let z=inset;z<depth-inset;z++)if(x===inset||z===inset||x===width-inset-1||z===depth-inset-1)add(blocks,seen,origin.x+x,origin.y+height+1+level,origin.z+z,p.beam);
  }
 }
 return blocks.length<=MAX_CITY_BUILDING_BLOCKS?blocks:null;
}