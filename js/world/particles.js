import * as THREE from 'three';
import {landHeight, PLACES, POND} from './terrain.js';

function dot(){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'#fff'); r.addColorStop(.25,'#fff'); r.addColorStop(1,'#fff0'); g.fillStyle=r; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); }
export const sprite=dot();

export function cloud(scene, n, color, size, place){
  const pos=new Float32Array(n*3), base=[];
  for(let i=0;i<n;i++){ const b=place(i); base.push([...b, Math.random()*6.28, .3+Math.random()]); pos.set(b,i*3); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({color,size,map:sprite,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  pts.frustumCulled=false; scene.add(pts);
  pts.userData.tick=t=>{ for(let i=0;i<n;i++){ const [x,y,z,ph,sp]=base[i];
      pos[i*3]=x+Math.sin(t*sp*.6+ph)*1.2; pos[i*3+1]=y+Math.sin(t*sp+ph*2)*.5; pos[i*3+2]=z+Math.cos(t*sp*.5+ph)*1.2; }
    g.attributes.position.needsUpdate=true; };
  return pts;
}
export function createParticles(scene, low){
  const spots=[...Object.values(PLACES), POND];
  const near=i=>{ const p=spots[i%spots.length], x=p.x+(Math.random()-.5)*20, z=p.z+(Math.random()-.5)*20; return [x, Math.max(0,landHeight(x,z))+.5+Math.random()*3, z]; };
  const flies=cloud(scene, low?20:45, '#fff29a', .28, near);
  const F=PLACES.flame, G=PLACES.gate;
  const gateFlies=cloud(scene, low?80:190, '#fff29a', .3, ()=>[G.x+(Math.random()-.5)*34, .6+Math.random()*3.5, G.z+(Math.random()-.5)*30]);
  const deepFlies=cloud(scene, low?70:170, '#ffe27a', .46, ()=>{ const t=Math.random(); return [G.x+(F.x-G.x)*(.35+.65*t)+(Math.random()-.5)*20, .6+Math.random()*5, G.z+(F.z-G.z)*(.35+.65*t)+(Math.random()-.5)*20]; });
  const flameFlies=cloud(scene, low?50:110, '#ffe27a', .42, ()=>{ const a=Math.random()*6.283, r=2+Math.random()*13; return [F.x+Math.cos(a)*r, .6+Math.random()*4.5, F.z+Math.sin(a)*r]; });
  const pollen=cloud(scene, low?50:140, '#ffd9ef', .1, ()=>[(Math.random()-.5)*120, 1+Math.random()*7, (Math.random()-.5)*120]);
  const mist=cloud(scene, low?40:90, '#557a78', 3, ()=>[19+6*Math.sin(-66/17)+(Math.random()-.5)*16, Math.random()*2, -66+Math.random()*3]);
  return t=>[flies,gateFlies,deepFlies,flameFlies,pollen,mist].forEach(c=>c.userData.tick(t));
}
