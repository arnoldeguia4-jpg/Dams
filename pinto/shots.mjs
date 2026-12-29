import fs from 'fs';
let s=fs.readFileSync('web/story.js','utf8');
s=s.replace(/import .*engine.js';/,"const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=t=>t,easeOut=t=>t,back=t=>t,win=(f,a,b)=>clamp((f-a)/(b-a));").replace(/import .*char3d.js';/,'const act=()=>({});').replace(/import L from .*/,fs.readFileSync('web/lines.js','utf8').replace('export default','const L ='));
fs.writeFileSync('work/s.mjs',s); const m=await import('./work/s.mjs'); const o=[];
for(const s of m.SHOTS) if(s.id!='thumb') o.push(Math.round(s.a+(s.b-s.a)*.22),Math.round(s.a+(s.b-s.a)*.8));
console.log(m.SHOTS.map(s=>`${s.id}:${s.a}-${s.b}(${s.b-s.a+1})`).join(' ')); fs.writeFileSync('work/stills.txt',o.join(','));
fs.writeFileSync('work/shots.txt',m.SHOTS.map(s=>`${s.id}:${s.a}-${s.b}`).join(' ')); fs.writeFileSync('work/cues.json',JSON.stringify(m.CUES)); fs.writeFileSync('work/trs.txt',m.TRANSITIONS.map(t=>t[0]).join(','));
