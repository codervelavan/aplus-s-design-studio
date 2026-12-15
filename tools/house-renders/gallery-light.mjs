// Run from project root with Node, g++ (OpenMP) and FFmpeg.
// Use a low ray count while adjusting the layout, 144 for delivery.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { parts, atlasWidth, atlasHeight, reflectance } from '../../dist/js/gallery-design.js';
const folder='.cache/irradiance/', bake=folder+'gallery-light'+(process.platform==='win32'?'.exe':'');
mkdirSync(folder,{recursive:true});
const rays=Number(process.argv[2]||144);
const lines=[[atlasWidth,atlasHeight,rays,parts.length].join(' ')];
for(const p of parts) {
  lines.push([p.id, reflectance[p.finish], Number(!!p.move), ...p.centre, ...p.size].join(' '));
  for(let i=0;i<6;i++) {
    const tile=p.tiles[i];
    lines.push(tile ? [tile.x,tile.y,tile.w,tile.h].join(' ') : '0 0 0 0');
  }
}
const scene=folder+'room.txt', atlas=folder+'irradiance.rgb';
writeFileSync(scene,lines.join('\n'));
const run=(program,args)=>execFileSync(program,args,{stdio:'inherit',windowsHide:true,env:{...process.env,OMP_NUM_THREADS:process.env.OMP_NUM_THREADS||'10'}});
run('g++',['-std=c++17','-fopenmp','-march=native','-O3','-ffast-math','tools/house-renders/gallery-light.cpp','-o',bake]);
run(bake,[scene,atlas]);
run('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',atlasWidth+'x'+atlasHeight,'-i',atlas,
  '-frames:v','1','-c:v','libwebp','-compression_level','6','-quality','96','dist/assets/gallery-light.webp']);
