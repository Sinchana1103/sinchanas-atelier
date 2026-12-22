// The dark canopy around the Eternal Flame. Lanterns hang from branches and light up as you walk in.
import * as THREE from 'three';
import {PLACES,landHeight,pathDistance,solids,rawWater,POND,riverX} from './terrain.js';
import {toon,strokeTex,leafTex,sway,instanced,rnd} from './painterly.js';
import {cards} from './vegetation.js';
import {sprite} from './particles.js';

export const DARK={r:14, fade:12};            // fully dark inside r, back to normal 12 units beyond
const F=PLACES.flame, G=PLACES.gate;
const sm=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
export const darkAmount=(x,z)=>1-sm(DARK.r,DARK.r+DARK.fade,Math.hypot(x-F.x,z-F.z));

export function createDarkGrove(scene, low){
  const dx=F.x-G.x, dz=F.z-G.z, len=Math.hypot(dx,dz), ux=dx/len, uz=dz/len, px=-uz, pz=ux;
  const at=(s,l)=>({x:G.x+ux*s+px*l, z:G.z+uz*s+pz*l});
  const bark=toon('#ffffff',{map:strokeTex('#3b2b2f',['#221a22','#5a4034','#2d2530'])});
  const trunks=[], keep=(x,z)=>!rawWater(x,z) && Math.abs(x-riverX(z))>8 && Math.hypot(x-POND.x,z-POND.z)>POND.r+3 && pathDistance(x,z)>3.2 && Math.hypot(x-F.x,z-F.z)>9.5 && Math.hypot(x-F.x,z-F.z)<30;
  const add=(x,z)=>{ trunks.push({x,z,y:landHeight(x,z)-.2,r:rnd()*6,s:.9+rnd()*.5}); solids.push({x,z,r:1.3}); };
  for(let s=10;s<len+10;s+=3.4) for(const side of [-1,1]){ const p=at(s,side*(6+rnd()*3.5)); if(keep(p.x,p.z)) add(p.x,p.z); }
  for(let i=0;i<(low?14:26);i++){ const a=rnd()*6.283, r=10+rnd()*14, x=F.x+Math.cos(a)*r, z=F.z+Math.sin(a)*r; if(keep(x,z)) add(x,z); }
  instanced(scene,new THREE.CylinderGeometry(.5,.95,15,8,1,true).translate(0,7.5,0),bark,trunks);

  // dense dark canopy overhead
  const leafMat=sway(toon('#ffffff',{map:leafTex(),alphaTest:.5,side:THREE.DoubleSide,emissive:'#040e0b'}),.08);
  const greens=['#173a30','#1f4a3a','#14302c','#2a5a3e','#10282a'].map(c=>new THREE.Color(c)), crowns=[];
  const crown=(x,z)=>crowns.push({x,z,y:landHeight(x,z)+10.5+rnd()*5,r:rnd()*6,s:.9+rnd()*.8,c:greens[(rnd()*5)|0]});
  for(let s=8;s<len+12;s+=2) for(let i=0;i<(low?2:3);i++){ const p=at(s,(rnd()-.5)*18); if(Math.hypot(p.x-F.x,p.z-F.z)<30) crown(p.x,p.z); }
  for(let i=0;i<(low?60:110);i++){ const a=rnd()*6.283, r=Math.sqrt(rnd())*22; crown(F.x+Math.cos(a)*r,F.z+Math.sin(a)*r); }
  for(const t of trunks) for(let i=0;i<3;i++) crowns.push({x:t.x+(rnd()-.5)*3,z:t.z+(rnd()-.5)*3,y:t.y+(11+i*2.4)*t.s,r:rnd()*6,s:t.s*(1+rnd()*.5),c:greens[(rnd()*5)|0]});
  instanced(scene,cards(3,6,2.4),leafMat,crowns);

  // lanterns hung from branches on both sides of the path
  const offC=new THREE.Color('#4a3b2c'), onC=new THREE.Color('#ffc766'), lamps=[];
  const branchMat=toon('#2f2229');
  const LY=landHeight(F.x,F.z)+3.6;            // one fixed height, above her head
  for(let k=0;k<5;k++) for(const side of [-1,1]){
    const s=18+k*4.2, l=at(s,side*3.2), ty=LY-3.6;
    const hang=LY, mat=toon('#ffffff',{color:'#4a3b2c',emissive:'#ff9a20',emissiveIntensity:0});
    const g=new THREE.Group(); g.position.set(l.x,hang,l.z);
    
    const body=new THREE.Mesh(new THREE.SphereGeometry(.38,14,10).scale(1,1.3,1),mat); g.add(body);
    for(const y of [.52,-.52]){ const cap=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.07,10),branchMat); cap.position.y=y; g.add(cap); }
    for(let i=0;i<3;i++){ const ring=new THREE.Mesh(new THREE.TorusGeometry(.375-Math.abs(i-1)*.04,.012,4,16).rotateX(Math.PI/2),branchMat); ring.position.y=(i-1)*.28; g.add(ring); }
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:sprite,color:'#ffb347',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending})); halo.scale.set(2.8,2.8,1); g.add(halo);
    scene.add(g); lamps.push({g,mat,halo,on:0,latched:false,want:false,wait:0,delay:side>0?.07:0,pair:k,ph:k+side,base:hang});
  }
  const lights=[0,1,2].map(()=>{ const l=new THREE.PointLight('#ffb15a',0,13); scene.add(l); return l; });
  const sorted=[];
  return {
    lamps,
    update(t,dt,player,allOn){
      const p=player.group.position, far=Math.hypot(p.x-F.x,p.z-F.z)>DARK.r+DARK.fade+2;
      const near={}; for(const m of lamps){ const d=Math.hypot(p.x-m.g.position.x,p.z-m.g.position.z); near[m.pair]=Math.min(near[m.pair]??99,d); }
      for(const m of lamps){
        const d=near[m.pair], want=d<4.4?true:d>5.6?false:m.want;     // both lanterns of a pair react together
        if(want!==m.want){ m.want=want; m.wait=0; }
        m.wait+=dt; if(m.latched!==m.want && m.wait>=m.delay) m.latched=m.want;    // the second one follows ~0.07s later
        m.on+=((m.latched?1:0)-m.on)*(1-Math.exp(-7*dt));
        const k=m.on*(.9+.1*Math.sin(t*7+m.ph*3));
        m.mat.emissiveIntensity=k*2.4; m.mat.color.lerpColors(offC,onC,m.on); m.halo.material.opacity=k*.5; 
      }
      sorted.length=0; sorted.push(...lamps.filter(m=>m.on>.02)); const dist=m=>Math.hypot(p.x-m.g.position.x,p.z-m.g.position.z);
      sorted.sort((a,b)=>dist(a)-dist(b));
      lights.forEach((l,i)=>{ const m=sorted[i]; if(m){ l.position.copy(m.g.position); l.intensity=m.on*22; } else l.intensity=0; });
    }
  };
}
