import {tone} from './score.js?v=pigment-5';
export function living(stage,arrive){
  const root=document.createElement('div');
  root.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:12';
  stage.append(root);
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
  canvas.style.cssText='width:100%;height:100%;object-fit:cover;position:absolute;inset:0';
  let frame,scene='',elapsed=0,last=0,beat=0;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const tall=()=>stage.clientWidth<stage.clientHeight;
  function button(title,x,y,action){
    const b=document.createElement('button');
    b.textContent=title;
    b.style.cssText='pointer-events:auto;position:absolute;transform:translate(-50%,-50%);background:#201e19df;color:#fff8ec;font:13px Georgia;letter-spacing:.04em;padding:0 14px;min-height:44px;border-radius:2px;white-space:nowrap;left:'+x+'%;top:'+y+'%';
    b.onclick=action;root.append(b);return b;
  }
  function clear(){
    cancelAnimationFrame(frame);frame=0;root.replaceChildren();scene='';
  }
  function reset(){
    clear();
    button('Experience the Space',50,73,()=>{arrive();menu()});
  }
  function menu(){
    clear();scene='menu';
    button('Reading',52,56,()=>play('Reading')).focus({preventScroll:true});
    button('Tea',43,70,()=>play('Tea'));
    button('Playtime',72,81,()=>play('Playtime'));
    button('Return',50,20,reset);
  }
  function play(name){
    clear();scene=name;elapsed=still.matches?8:0;last=beat=0;
    canvas.width=tall()?1225:1600;canvas.height=tall()?1284:600;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',name+' in the living room');
    root.append(canvas);
    button('Return',69,20,menu);
    const toggle=button('Pause',31,20,()=>{
      if(frame){cancelAnimationFrame(frame);frame=0;toggle.textContent='Resume'}
      else if(elapsed>=8)play(name);
      else{last=0;frame=requestAnimationFrame(draw);toggle.textContent='Pause'}
    });
    toggle.hidden=still.matches;
    if(!toggle.hidden)toggle.focus({preventScroll:true});
    function draw(now){
      elapsed=Math.min(8,elapsed+(last?(now-last)/1000:0));last=now;
      const t=elapsed, night=Math.max(0,(t-3)/5), warm=Math.sin(Math.PI*t/8);
      const W=canvas.width,H=canvas.height;
      c.clearRect(0,0,W,H);
      c.fillStyle='rgba(241,136,44,'+warm*.27+')';c.fillRect(0,0,W,H);
      c.fillStyle='rgba(9,17,37,'+night*.81+')';c.fillRect(0,0,W,H);
      c.save();
      if(tall()){c.translate(-726,108);c.scale(1.69,1.69)}
      const glow=c.createRadialGradient(770,370,30,770,370,340);
      glow.addColorStop(0,'rgba(255,177,77,'+night*.48+')');glow.addColorStop(1,'transparent');
      c.fillStyle=glow;c.fillRect(410,20,720,720);
      c.globalAlpha=Math.min(1,t*1.4);
      const oval=(x,y,a,b,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
      const stroke=(x,y,u,v,w,color)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.lineCap='round';c.strokeStyle=color;c.stroke()};
      function person(x,y,k,dir,cloth,reading=false){
        c.save();c.translate(x,y);c.scale(k*dir,k);
        const nod=Math.sin(t*2+x)*3,skin='#965a3c',ink='#282122';
        oval(11,6,53,10,'#20181466');
        stroke(-15,-5,34,0,32,ink);stroke(34,0,43,42,20,ink);
        stroke(0,-19,-4+nod,-75,52,cloth);
        stroke(0,-79,2,-95,18,skin);
        oval(3+nod,-108,21,26,skin);oval(-4+nod,-117,23,20,ink);
        oval(-15+nod,-101,12,22,ink);
        stroke(-13,-71,-9,-36,18,cloth);
        const lift=reading?6:12*Math.sin(t*2);
        stroke(-9,-36,32,-48-lift,12,skin);
        if(reading){
          stroke(33,-50,17,-69,6,'#e4cf9b');stroke(33,-50,52,-63,6,'#fff3d2');
          stroke(33,-50,33+17*Math.cos(t*2),-68,2,'white');
        }else if(name==='Tea'){
          c.fillStyle='#e9d5bc';c.fillRect(29,-63-lift,18,16);
        }
        c.restore();
      }
      person(708,381,1,1,'#d2ad7e',name==='Reading');
      if(name==='Tea')person(859,381,1,-1,'#5e5551');
      if(name==='Playtime'){
        person(871,493,.78,-1,'#c88146');
        person(983,502,.68,-1,'#e5d9be');
        for(let i=0;i<6;i++){
          c.fillStyle=['#975134','#c7a15e','#607561'][i%3];
          c.fillRect(897+i%2*19,506-Math.floor(i/2)*18-35*Math.max(0,Math.min(1,i-t)),18,18);
        }
      }
      c.restore();
      if(!still.matches&&t>beat+1.7){beat=t;tone(name==='Tea'?880:name==='Reading'?330:587,.28,.016)}
      if(t<8)frame=requestAnimationFrame(draw);
      else{frame=0;toggle.textContent='Replay'}
    }
    frame=requestAnimationFrame(draw);
  }
  reset();
  addEventListener('scroll',()=>{if(scene&&scene!=='menu')reset()},{passive:true});
  for(const event of ['resize','hashchange','pagehide','house-room-change'])addEventListener(event,reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
  addEventListener('keydown',e=>{if(scene&&e.key==='Escape')reset()});
  return show=>{
    root.hidden=!show;
    if(!show&&scene)reset();
  };
}
