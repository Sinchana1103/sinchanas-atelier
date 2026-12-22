import * as THREE from 'three';
import {add,box,cyl,mat,label} from './common.js';
import {PLACES,landHeight,solids} from '../world/terrain.js';
import {roof} from '../world/scenery.js';
import {toon} from '../world/painterly.js';
import {gallery} from '../../data/gallery.js';
import {showGallery} from '../core/ui.js';
export function createSanctuary({scene,spots}){
  const {x,z}=PLACES.sanctuary, wood=mat('#9a6a3c'), canvas=mat('#f4ead0');
  const hx=x+4, hz=z-8, cream=toon('#e8d6ac'), beam=toon('#5b342c'), lit=new THREE.MeshBasicMaterial({color:'#ffd36b'});
  for(const dx of [-2.4,0,2.4]) solids.push({x:hx+dx,z:hz,r:2.6});
  add(scene,box(7,3,5),cream,hx,1.5,hz); add(scene,box(4.6,2.4,3.6),cream,hx,4.6,hz);
  for(const dx of [-3.5,-1.2,1.2,3.5]) add(scene,box(.25,3,.25),beam,hx+dx,1.5,hz+2.55);
  for(const dx of [-2.3,2.3]) add(scene,box(1.2,1.1,.1),lit,hx+dx,1.7,hz+2.53);
  add(scene,box(1.3,2.1,.12),beam,hx,1.05,hz+2.55); add(scene,box(1.4,1,.1),lit,hx,4.6,hz+1.83);
  for(const [r,h,y] of [[6.2,1.8,3],[4.6,2,5.8]]){ const m=roof(r,h,'#5b4a78'); m.position.set(hx,landHeight(hx,hz)+y,hz); scene.add(m); }
  add(scene,cyl(.7,.7,.15,20),toon('#c23b30'),hx-3,2.4,hz+2.8).rotation.x=Math.PI/2;
  for(const dx of [1.5,4,6.5]) add(scene,box(.1,.1,.1),wood,x+dx,0,z-7,2.2);
  add(scene,box(3,.15,1.4),wood,x-4,1,z-1,1.5); [[-5.2,-1.5],[-2.8,-1.5],[-5.2,-.5],[-2.8,-.5]].forEach(([a,b])=>add(scene,box(.14,1,.14),wood,x+a,.5,z+b));
  ['#e0379f','#2aa89a','#ffb02e','#5b6ee1'].forEach((c,i)=>add(scene,cyl(.12,.12,.3),mat(c),x-5+i*.45,1.22,z-1));
  [-1,0,1].forEach(i=>{ const px=x+i*3, pz=z+2-Math.abs(i)*.8, n=i+1, art=gallery[n];
    add(scene,box(.12,2.4,.12),wood,px-.6,1.2,pz-.15,.5); add(scene,box(.12,2.4,.12),wood,px+.6,1.2,pz-.15,.5);
    const m=art?new THREE.MeshBasicMaterial():canvas;
    if(art) new THREE.TextureLoader().load(art.file,t=>{ t.colorSpace=THREE.SRGBColorSpace; m.map=t; m.needsUpdate=true; });
    add(scene,box(1.8,1.4,.1),m,px,1.8,pz);
    spots.push({x:px,z:pz+1,r:1.8,label:'VIEW ARTWORK',action:()=>showGallery(art?n:undefined)}); });
  label(scene,"The Artist's Sanctuary",x-3,4.4,z+1);
}
