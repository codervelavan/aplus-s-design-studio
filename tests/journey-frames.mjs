// Visual regression checkpoints, including positions between the named rooms.
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const url = process.env.SITE_URL || 'http://127.0.0.1:8176/';
const dir = '.cache/' + (process.env.CAPTURE || 'journey');
mkdirSync(dir, {recursive:true});
const errors = [];
const views = (process.env.SIZES || '1280x800,390x844').split(',');
const route = process.env.SCENE || 'house';
const defaults = {
  house: '0,.155,.36,.39,.3905,.425,.445,.48,.5125,.55,.5805,.6355,.6945,.7445,.79,.825,.886,.94,.9655,.96599,.98,1,wing.02,wing.5,work,project0,project2,services,studio,contact',
  gallery: '0,.05,.1,.15,.18,.2,.23,.28,.33,.4,.45,.54,.58,.63,.68,.74,.82,.87,.90,.93,.96,.98,.999,1.001',
  home: '0,court,work,project0,project2,services,studio,contact',
};
const frames = (process.env.FRAMES || defaults[route]).split(',');
try {
  for (const size of views) {
    const [width,height] = size.split('x').map(Number);
    const page = await browser.newPage({viewport:{width,height},hasTouch:width<800});
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if(msg.type()==='error') errors.push(msg.text().slice(0,700)); });
    await page.addInitScript(()=>sessionStorage.setItem('as-visited','1'));
    await page.goto(url+'#/'+(route==='home'?'':route));
    if (route==='gallery') await page.waitForFunction(()=>Number(document.querySelector('#house-stage').dataset.seconds)>=4.5);
    if (route==='house') await page.waitForSelector('#house-stage[data-progress]');
    await page.evaluate(()=>document.fonts.ready);
    for (const frame of frames) {
      const y = await page.evaluate(async ({frame,route})=>{
        const get = s=>document.querySelector(s);
        const j=get('#house-journey'), s=get('#house-stage'), grid=get('#featured-grid');
        let top=0;
        if (frame.startsWith('wing')) top=j.offsetTop+j.offsetHeight-innerHeight+Number(frame.slice(4))*innerHeight;
        else if (frame.startsWith('project')) {
          const stage=grid.firstElementChild;
          top=grid.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0)
              +(grid.offsetHeight-stage.offsetHeight)*(Number(frame.slice(7))+.68)/4;
        } else if(frame==='court')top=get('#cinema').offsetHeight+get('#cinema').offsetTop-innerHeight;
        else if(isNaN(frame))top=get('#'+(frame==='work'?'featured-projects':frame)).getBoundingClientRect().top+scrollY-68;
        else if (route==='gallery')top=j.offsetTop+Number(frame)*6*innerHeight;
        else if (route==='house')top=j.offsetTop+(j.offsetHeight-s.offsetHeight)*(await import('./js/landing-travel.js')).scrollAtCamera(Number(frame));
        scrollTo({top,behavior:'instant'});
        return top;
      },{frame,route});
      if (!isNaN(frame) && route!=='home') await page.waitForFunction(({f,r})=>{
        const d = document.querySelector('#house-stage').dataset;
        if (r==='gallery') return f>=1 ? !d.gallery : Math.abs(+d.gallery-f)<.001;
        return Math.abs(+d.progress-f)<.00061 || (f===1 && document.body.classList.contains('in-wing'));
      },{f:Number(frame),r:route},{timeout:9000});
      await page.waitForTimeout(Number(process.env.PAUSE || (isNaN(frame)?650:300)));
      const name = size+'-'+frame;
      await page.screenshot({path:dir+'/'+name+'.jpg',quality:90});
      const state = await page.evaluate(()=>[scrollY,document.documentElement.scrollWidth>innerWidth,document.querySelector('.studio-world')?.dataset.pose]);
      console.log(name, Math.round(y), ...state);
      if (state[1]) errors.push(name+' horizontal overflow');
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
