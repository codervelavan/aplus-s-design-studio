import { rooms } from './rooms.js';

// Pose values address the existing camera track. Extra scroll distance holds each
// camera in place while the finish develops, without speeding up travel between rooms.
export const stops = [
  {id:'threshold',pose:.39}, ...rooms.map(({id,arrival})=>({id,pose:arrival})),
  {id:'exterior',pose:.965}
];
const original=[[0,0]];
rooms.forEach((room,i)=>{
  const start=2+i*2;
  original.push([start,room.start]);
  if(!i)original.push([start+.58,.475]);
  original.push([start+(i? .65:1.20),room.arrival-.008],[start+(i?1.15:1.70),room.arrival+.008]);
});
original.push([12,.78],[14,1]);
function interpolate(value,points,x,y){
  const i=points.findIndex(point=>point[x]>=value);
  if(i<0)return points.at(-1)[y];
  if(!i)return points[0][y];
  const a=points[i-1],b=points[i];
  return a[y]+(b[y]-a[y])*(value-a[x])/(b[x]-a[x]);
}
const points=original.map(point=>[...point]);
let extra=0;
for(const stop of stops){
  const end=stop.pose+.001;
  const start=interpolate(stop.pose,original,1,0)+extra;
  const hold=stop.id==='exterior'?3.25:2.25;
  for(const point of points)if(point[1]>stop.pose)point[0]+=hold;
  points.push([start,stop.pose],[start+hold,end]);
  extra+=hold;
}
points.sort((a,b)=>a[1]-b[1]);
export const travelLength=14+extra;
export const cameraAtScroll=f=>interpolate(f*travelLength,points,0,1);
export const scrollAtCamera=p=>interpolate(p,points,1,0)/travelLength;
