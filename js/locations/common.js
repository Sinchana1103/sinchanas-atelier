import * as THREE from 'three';
import {landHeight, solids} from '../world/terrain.js';
import {toon} from '../world/painterly.js';
export const mat=(color,extra={})=>toon(color,extra);
export function add(scene, geo, material, x, y, z, solid=0){
  const m=new THREE.Mesh(geo,material); m.position.set(x, landHeight(x,z)+y, z); m.castShadow=m.receiveShadow=true; scene.add(m);
  if(solid) solids.push({x,z,r:solid}); return m;
}
export const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
export const cyl=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n);
export const ball=(r,d=1)=>new THREE.IcosahedronGeometry(r,d);
export function label(scene, text, x, y, z, color='#fff3c4'){
  const c=document.createElement('canvas'); c.width=512; c.height=96; const g=c.getContext('2d');
  g.font='bold 46px Georgia'; g.textAlign='center'; g.textBaseline='middle'; g.shadowColor='#000'; g.shadowBlur=12; g.fillStyle=color; g.fillText(text,256,48,500);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false})); s.scale.set(3.6,.68,1); s.position.set(x,landHeight(x,z)+y,z); scene.add(s); return s;
}
