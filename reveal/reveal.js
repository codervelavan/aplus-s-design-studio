import { readFinishes, saveFinishes } from '../js/finishes.js';
import {House} from './architecture.js';
const $=id=>document.getElementById(id),onReduce=matchMedia('(prefers-reduced-motion:reduce)');
const stage=$('stage'),journey=$('journey'),canvas=$('world');
const chapters=[
 {min:0,at:.026,part:'void',kicker:'01 / THE VOID',title:'Every space begins with a vision.',copy:'A residence awaiting form. Follow the lines and watch a space emerge.',next:['Begin the reveal',.156]},
 {min:.075,at:.175,part:'build',kicker:'02 / THE CONSTRUCTION',title:'From line to light.',copy:'Scroll to assemble the foundation, frame, glass, furnishings and warm light. Scroll back to see them come apart.',next:['See the finished house',.319]},
 {min:.310,at:.405,part:'entry',kicker:'03 / THE THRESHOLD',title:'The threshold awaits.',copy:'Cross the reflecting court and follow the light through the pivot door.',next:['Step into the living room',.512]},
 {min:.461,at:.512,part:'room',kicker:'04 / LIVING ROOM',title:'Room to slow down.',copy:'Low upholstery and oak underfoot soften the long line of glass.'},
 {min:.553,at:.580,part:'room',kicker:'04 / KITCHEN',title:'Stone at the centre.',copy:'A veined stone island catches the light against darker walnut joinery.'},
 {min:.607,at:.635,part:'room',kicker:'04 / DINING',title:'A place to gather.',copy:'A low pendant pools warm light over a rounded oak table.'},
 {min:.669,at:.694,part:'room',kicker:'04 / MASTER BEDROOM',title:'A softer rhythm.',copy:'Ribbed walnut, linen and a low pool of light define a quieter part of the house.'},
 {min:.722,at:.744,part:'room',kicker:'04 / BATHROOM',title:'A wash of warmth.',copy:'Pale stone, a freestanding tub and soft mirror lighting turn a routine into a pause.'},
 {min:.782,at:.834,part:'material',kicker:'05 / MATERIAL ATELIER',title:'Make it yours.',copy:'Tap the sofa or the coffee table to change its finish in the live scene.'},
 {min:.869,at:.912,part:'project',kicker:'06 / DESIGN EXHIBITION',title:'Three ways to inhabit it.',copy:'Three conceptual commissions staged in the same house. Select one to change the exhibit.',next:['Plan a consultation','consult']},
];
const phases=[[.00,'Blueprint'],[.074,'Foundation'],[.118,'Structural frame'],[.159,'Walls & roof'],[.199,'Windows & doors'],[.220,'Natural materials'],[.247,'Furniture'],[.278,'Architectural lighting'],[.312,'Residence complete']];
const options={
 sofa:{desc:'A low modular sofa. Compare the soft reflectance of linen, olive upholstery and cognac.',variants:[['linen','Oat linen','#ccbb9c'],['olive','Olive weave','#74815f'],['cognac','Cognac','#a36849']]},
 stone:{desc:'A rounded stone tabletop. Compare soft ivory, green-tinted stone and deep noir.',variants:[['ivory','Ivory marble','#d0c8b1'],['green','Verde stone','#6f867a'],['noir','Noir stone','#484441']]}
};
const projects=[
 ['A warm living scheme built around oat linen and an ivory table. Concept only, not built work.','linen','ivory'],
 ['A darker walnut kitchen anchored by pale veined marble and warm architectural light. Concept only, not built work.','olive','green'],
 ['A private suite with a walnut headboard, textured bedding and muted green accents. Concept only, not built work.','cognac','noir']
];
let house;try{house=new House(canvas);}catch(error){console.error('House renderer unavailable',error);$('fallback').hidden=false;canvas.hidden=true;}
let choice=readFinishes(),selected='sofa',project=0,active=-1,last=-1,target=0,current=0,raf=0,reset=false,frameTime=0;
const clamp=n=>Math.min(1,Math.max(0,n));
const range=()=>Math.max(1,journey.offsetHeight-stage.offsetHeight);
const scrollTop=()=>document.scrollingElement?.scrollTop||0;
function go(v){
 if(v==='consult'){$('consult').scrollIntoView({behavior:onReduce.matches?'instant':'smooth'});return;}
 window.scrollTo({top:journey.offsetTop+range()*Number(v),behavior:onReduce.matches?'instant':'smooth'});
}
function renderSwatches(){
 const s=options[selected];$('material-note').textContent=s.desc;
 $('swatches').replaceChildren(...s.variants.map(([id,name,color])=>{
  const b=document.createElement('button');b.type='button';b.dataset.finish=id;b.setAttribute('aria-pressed',String(choice[selected]===id));const chip=document.createElement('i');chip.style.setProperty('--sw',color);chip.setAttribute('aria-hidden','true');b.append(chip,name);
  b.onclick=()=>{choice[selected]=id;saveFinishes(choice);house?.setFinish(selected,id);renderSwatches();$('swatches').querySelector('[data-finish="'+id+'"]')?.focus({preventScroll:true});tick(true)};return b;
 }));
 $('finish-name').textContent='Selected: '+(s.variants.find(v=>v[0]===choice[selected])?.[1]||'');
 document.querySelectorAll('.object-tabs button').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.object===selected)));
}
house?.setFinish('timber',choice.timber);
function setObject(v){if(!options[v])return;selected=v;renderSwatches();if(active===8)$('finish-name').textContent='Selected: '+options[v].variants.find(x=>x[0]===choice[v])[1];}
function navState(group,button){
 for(const n of document.querySelectorAll(group))n===button?n.setAttribute('aria-current','step'):n.removeAttribute('aria-current');
}
function paintChapter(i){
 if(i===active)return;
 const c=chapters[i];active=i;
 stage.dataset.part=c.part;$('chapter-kicker').textContent=c.kicker;$('chapter-title').textContent=c.title;$('chapter-copy').textContent=c.copy;
 const next=$('next');next.hidden=!c.next;if(c.next){next.textContent=c.next[0];next.onclick=()=>go(c.next[1]);}
 $('materials').hidden=c.part!=='material';$('projects').hidden=c.part!=='project';$('model-pins').hidden=c.part!=='material'||!house;$('room-nav').hidden=c.part!=='room';
 const n=c.part==='room'?3:['void','build','entry',null,'material','project'].indexOf(c.part);
 navState('.rail button',document.querySelectorAll('.rail button')[n]);navState('.room-nav button',c.part==='room'?document.querySelectorAll('.room-nav button')[i-3]:null);
 if(c.part==='material')renderSwatches();
 if(house){for(const k of ['sofa','stone'])house.setFinish(k,c.part==='project'?(k==='sofa'?projects[project][1]:projects[project][2]):choice[k]);}
}
function pins(){
 if(!house||active!==8)return;
 for(const id of ['sofa','stone']){
  const p=house.pin(id),node=$('pin-'+id);
  node.hidden=p.z>=1||p.x<8||p.x>91||p.y<17||p.y>(innerWidth<=840&&innerHeight>innerWidth?62:81);
  if(!node.hidden){node.style.left=p.x+'%';node.style.top=p.y+'%';}
 }
}
function step(now){
 const dt=frameTime?Math.min(125,Math.max(8,now-frameTime)):17;frameTime=now;raf=0;const visible=scrollTop()<=journey.offsetTop+range()+stage.offsetHeight*.16;
 if(!visible&&active===9&&!reset){current=target;return;}
 current=onReduce.matches?target:current+(target-current)*(1-Math.exp(-dt/58));
 if(Math.abs(current-target)<.0004)current=target;
 let i=chapters.length-1;while(i>0&&current<chapters[i].min)i--;
 paintChapter(i);
 const k=chapters[i],isProject=k.part==='project';
 // Reduced motion displays discrete, meaningful stations rather than travelling between them.
 const snapped=onReduce.matches&&i===1?Math.max(.09,phases.findLast(x=>current>=x[0])?.[0]+.041||.175):k.at;
 const p=onReduce.matches?snapped:current;
 if(reset||Math.abs(p-last)>.00002){house?.frame(p,isProject?project:-1);last=p;pins();reset=false;}
 const phase=phases.findLast(x=>current>=x[0])[1];
 $('progress-label').textContent=current<.075?'SCROLL TO ENTER':current<.322?phase.toUpperCase():k.kicker.split('/')[1].trim();
 $('scale-label').textContent=current<.31?phase.toUpperCase():k.kicker.split('/')[1].trim();
 $('percent').textContent=String(Math.round(current*100)).padStart(2,'0')+'%';$('progress').style.setProperty('--p',Math.round(current*1000)/10+'%');
 stage.dataset.progress=current.toFixed(3);stage.dataset.construction=phase;
 if(current!==target)raf=requestAnimationFrame(step);
}
function tick(force=false){target=clamp((scrollTop()-journey.offsetTop)/range());reset=reset||force;if(!raf){frameTime=0;raf=requestAnimationFrame(step);}}
function size(){house?.setSize(stage.clientWidth,stage.clientHeight);tick(true);}
document.querySelectorAll('[data-go]').forEach(n=>n.onclick=()=>go(n.dataset.go));
document.querySelectorAll('[data-object]').forEach(n=>n.onclick=()=>setObject(n.dataset.object));
canvas.addEventListener('click',e=>{
 if(!house||active!==8)return;
 const r=canvas.getBoundingClientRect(),obj=house.hit((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
 if(obj)setObject(obj);
});
document.querySelectorAll('[data-project]').forEach(n=>n.onclick=()=>{
 project=Number(n.dataset.project);$('project-note').textContent=projects[project][0];document.querySelectorAll('[data-project]').forEach(x=>x.setAttribute('aria-pressed',String(x===n)));
 house?.setFinish('sofa',projects[project][1]);house?.setFinish('stone',projects[project][2]);tick(true);
});
$('consult-form').addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);
 const body=['A+S DESIGN STUDIO | CONSULTATION DRAFT','This prototype has not sent or submitted these details.','',...['name','email','type','brief'].map(x=>x.toUpperCase()+': '+String(f.get(x)||''))].join('\n');
 const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Aplus-consultation-draft.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);$('form-status').textContent='Your draft has downloaded. Nothing has been sent.';
});
addEventListener('scroll',()=>tick(),{passive:true});addEventListener('resize',size,{passive:true});onReduce.addEventListener('change',()=>tick(true));
paintChapter(0);size();
