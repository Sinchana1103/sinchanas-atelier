import * as THREE from 'three';
import {add,box,cyl,ball,mat,label} from './common.js';
import {PLACES,landHeight} from '../world/terrain.js';
import {showAbout} from '../core/ui.js';
import {toon,leafTex,strokeTex} from '../world/painterly.js';
function clump(r){ const parts=[0,1.05,2.1].map(a=>new THREE.PlaneGeometry(r*2,r*2).rotateX(a*.3).rotateY(a).toNonIndexed());
  const g=new THREE.BufferGeometry();
  for(const n of ['position','normal','uv']) g.setAttribute(n,new THREE.Float32BufferAttribute(parts.flatMap(p=>[...p.attributes[n].array]),n==='uv'?2:3)); return g; }
export function createOrigin({scene,spots}){
  const {x,z}=PLACES.origin, bark=mat('#ffffff',{map:strokeTex('#76533f',['#4b3538','#a97c50','#c99a62'])});
  const leaf=toon('#4f9a58',{map:leafTex(),alphaTest:.5,side:THREE.DoubleSide,emissive:'#1c3a24'});
  add(scene,cyl(1.3,2.4,9,9),bark,x-4,4.5,z-3,2.4);
  for(let i=0;i<8;i++){ const a=i*.785;
    const root=add(scene,cyl(.15,.7,4,6),bark,x-4+Math.cos(a)*2.4,.2,z-3+Math.sin(a)*2.4); root.rotation.set(Math.sin(a)*1.35,0,-Math.cos(a)*1.35);
    const br=add(scene,cyl(.2,.5,5,6),bark,x-4+Math.cos(a)*2,8.5,z-3+Math.sin(a)*2); br.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9);
    add(scene,clump(2.6),leaf,x-4+Math.cos(a)*4.2,10+(i%3),z-3+Math.sin(a)*4.2); }
  for(let i=0;i<14;i++) add(scene,clump(2.6),leaf,x-4+Math.cos(i*2.4)*(i%4),11+(i%5),z-3+Math.sin(i*2.4)*(i%4));
  const wood=mat('#9a6a3c');
  add(scene,box(2.6,.2,.8),wood,x+1,.6,z,1); add(scene,box(2.6,.8,.15),wood,x+1,1.2,z-.45);
  add(scene,box(.7,.08,.5),mat('#f4ead0'),x+.5,.75,z);
  label(scene,'The Origin Tree',x-1,4.5,z);
  spots.push({x:x+1,z,r:3,label:'OPEN SKETCHBOOK',action:showAbout});
}
