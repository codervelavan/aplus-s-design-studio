import { Vector3, Color } from '../reveal/three.module.min.js';

// Render selected finishes with the active camera. Copy the lit pass before
// restoring the WebGL buffer so both sides of the wipe stay independently visible.
export function createSelectedPass(house){
  const plate=document.createElement('canvas');
  const pivot=new Vector3(0,1.3,.2),up=new Vector3(0,1,0);
  let previous='';
  return function capture(stop,t,choice){
    const orbit=stop.id==='exterior'?Math.round(Math.min(1,Math.max(0,(3.25*t-1.25)/1.5))*24):0;
    const {renderer,camera,scene}=house,source=renderer.domElement;
    const key=[stop.id,orbit,source.width,source.height,...Object.values(choice)].join('/');
    if(key===previous)return plate;
    const eye=camera.position.clone(),quaternion=camera.quaternion.clone();
    const restore=[];
    const finish=(material,color,roughness)=>{
      restore.push([material,material.color.clone(),material.roughness]);
      material.color.copy(color);material.roughness=roughness;
    };
    finish(house.seatStudy,house.upholstery.color,house.upholstery.roughness);
    finish(house.tableStudy,house.inspectStone.color,house.inspectStone.roughness);
    for(const wood of [house.livingWood,house.bedWood,house.kitchenWood]){
      finish(wood,new Color({walnut:0x805941,oak:0xc49a68,smoked:0x604938}[choice.timber]),.47);
    }
    const angle=orbit/24*13*Math.PI/180;
    camera.position.sub(pivot).applyAxisAngle(up,angle).add(pivot);
    camera.rotateOnWorldAxis(up,angle);
    const exposure=renderer.toneMappingExposure;
    try{
      renderer.toneMappingExposure=exposure*1.16;
      renderer.render(scene,camera);plate.width=source.width;plate.height=source.height;
      plate.getContext('2d').drawImage(source,0,0);previous=key;
    }finally{
      for(const [material,color,roughness] of restore){material.color.copy(color);material.roughness=roughness;}
      renderer.toneMappingExposure=exposure;camera.position.copy(eye);camera.quaternion.copy(quaternion);renderer.render(scene,camera);
    }
    return plate;
  };
}
