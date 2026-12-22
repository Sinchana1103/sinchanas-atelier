// Landmarks from the references: stone lanterns, the red pavilion up stone steps, and sun rays.
import * as THREE from 'three';
import {landHeight, pathDistance, riverX, PLACES, solids} from './terrain.js';
import {toon, strokeTex, canvasTex, instanced, rnd} from './painterly.js';

export function roof(radius, height, color){       // curved, upturned tiled roof
  const pts=[]; for(let i=0;i<=10;i++){ const t=i/10; pts.push(new THREE.Vector2(.05+radius*t, height*Math.pow(1-t,1.9)+Math.pow(t,6)*height*.18)); }
  return new THREE.Mesh(new THREE.LatheGeometry(pts,4).rotateY(Math.PI/4), toon(color,{side:THREE.DoubleSide,map:strokeTex('#ffffff',['#bbbbbb','#dddddd'],60)}));
}
const mesh=(parent,geo,mat,x,y,z)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; parent.add(m); return m; };

export function lantern(scene,x,z){
  const g=new THREE.Group(), stone=toon('#56766d'), glow=new THREE.MeshBasicMaterial({color:'#ffdf7a'});
  mesh(g,new THREE.CylinderGeometry(.38,.5,.3,8),stone,0,.15,0); mesh(g,new THREE.CylinderGeometry(.14,.2,1.1,8),stone,0,.8,0);
  mesh(g,new THREE.CylinderGeometry(.42,.3,.18,8),stone,0,1.42,0); mesh(g,new THREE.BoxGeometry(.42,.42,.42),glow,0,1.72,0);
  for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) mesh(g,new THREE.BoxGeometry(.09,.46,.09),stone,a*.23,1.72,b*.23);
  const r=roof(.66,.45,'#3f5e58'); r.position.y=1.94; g.add(r); mesh(g,new THREE.SphereGeometry(.09,8,6),stone,0,2.45,0);
  g.position.set(x,landHeight(x,z),z); g.scale.setScalar(.7); scene.add(g); solids.push({x,z,r:.3});
}

export function createScenery(scene){
  for(const [x,z] of [[-33,4],[-12,-38],[5,-38],[41,6],[-6,38]]) lantern(scene,x,z);
  // stepping stones along every path
  const list=[];
  for(let i=0;i<9000 && list.length<520;i++){ const x=(rnd()-.5)*120, z=(rnd()-.5)*120;
    if(pathDistance(x,z)<.8 && Math.abs(x-riverX(z))>7 && list.every(s=>Math.hypot(s.x-x,s.z-z)>1.05)) list.push({x,z,y:landHeight(x,z),r:rnd()*6,s:.6+rnd()*.5}); }
  instanced(scene,new THREE.CylinderGeometry(.62,.7,.09,7),toon('#c7b48c',{map:strokeTex('#ffffff',['#cfcfcf','#eeeeee','#aaaaaa'],14)}),list).receiveShadow=true;

  // red-roofed pavilion at the top of stone steps (bamboo grove)
  const p={x:57,z:4}, base=landHeight(p.x,p.z), g=new THREE.Group(), red=toon('#c2432f'), wood=toon('#7a3a2e'), stone=toon('#7d9186');
  for(let i=0;i<7;i++) mesh(g,new THREE.BoxGeometry(1,.34,3.6),stone,-10+i*1.05,.17+i*.29,0);
  mesh(g,new THREE.BoxGeometry(7,2.3,7),stone,.6,1.1,0);
  for(const [a,b] of [[-2,-2],[2,-2],[-2,2],[2,2]]) mesh(g,new THREE.CylinderGeometry(.22,.22,3.4,10),red,.6+a,3.9,b);
  for(const b of [-2,2]) mesh(g,new THREE.BoxGeometry(4.2,.2,.14),wood,.6,3.1,b);
  const r1=roof(5,2.2,'#d0563c'); r1.position.set(.6,5.5,0); g.add(r1); const r2=roof(2.6,1.5,'#b8432f'); r2.position.set(.6,7,0); g.add(r2);
  g.position.set(p.x,base,p.z); scene.add(g); solids.push({x:p.x+.6,z:p.z,r:4.6}); for(let i=0;i<6;i++) solids.push({x:p.x-10+i,z:p.z,r:1.5});

  // slanting shafts of sunlight
  const beamTex=canvasTex(128,256,c=>{ const v=c.createLinearGradient(0,0,0,256); v.addColorStop(0,'#0000'); v.addColorStop(.3,'#ffffff'); v.addColorStop(1,'#0000'); c.fillStyle=v;
    for(const [x,w] of [[20,22],[58,10],[84,30]]){ c.globalAlpha=.6; c.fillRect(x,0,w,256); c.globalAlpha=.3; c.fillRect(x-8,0,w+16,256); } });
  const rays=new THREE.MeshBasicMaterial({map:beamTex,color:'#ffe2a0',transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const geo=new THREE.PlaneGeometry(7,20);
  Object.values(PLACES).forEach((pl,i)=>{ for(let k=0;k<3;k++){ const m=new THREE.Mesh(geo,rays); m.position.set(pl.x-12+k*9+i%3, 8, pl.z-9-k*3); m.rotation.z=-.5; scene.add(m); } });
  return t=>{ rays.opacity=.11+Math.sin(t*.6)*.035; };
}
