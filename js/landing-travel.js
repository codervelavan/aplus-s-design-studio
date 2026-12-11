import { rooms } from './rooms.js';

// Translate physical viewport travel to the authored camera and film coordinates.
const knots = [[0,0]];
rooms.forEach((room,index)=>{
  const start = 2 + index*2;
  knots.push([start,room.start]);
  if(index===0) knots.push([start+.58,.475]);
  knots.push([start+(index===0?1.20:.65),room.arrival-.008],
    [start+(index===0?1.70:1.15),room.arrival+.008]);
});
knots.push([12,.78],[14,1]);

function interpolate(value,source,destination){
  const i=knots.findIndex(point=>point[source]>=value);
  if(i<0)return knots.at(-1)[destination];
  if(i===0)return knots[0][destination];
  const a=knots[i-1],b=knots[i];
  return a[destination]+(b[destination]-a[destination])*(value-a[source])/(b[source]-a[source]);
}
export const cameraAtScroll = fraction=>interpolate(fraction*14,0,1);
export const scrollAtCamera = pose=>interpolate(pose,1,0)/14;
