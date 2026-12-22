import * as THREE from 'three';
import {add,box,mat} from './common.js';
import {PLACES,pathDistance} from '../world/terrain.js';
import {toast} from '../core/ui.js';
import {canvasTex} from '../world/painterly.js';
export function createGate({scene,spots}){
  const g=PLACES.gate, wood=mat('#8a5a32'); let best={x:g.x+3.5,z:g.z-2,d:0};
  for(let a=0;a<6.28;a+=.1) for(let r=5;r<=9;r+=1){ const px=g.x+Math.cos(a)*r, pz=g.z+Math.sin(a)*r, d=pathDistance(px,pz);
    if(d>3.5 && (best.d<=3.5 || r<best.r)) best={x:px,z:pz,d,r}; }
  const x=best.x-3.5, z=best.z+2;       // sign sits on grass, well off every path
  const tex=canvasTex(512,160,c=>{ c.fillStyle='#9a6a3c'; c.fillRect(0,0,512,160);
    for(let i=0;i<60;i++){ c.strokeStyle=i%2?'#7d5028':'#b07c48'; c.lineWidth=1+Math.random()*2; c.beginPath(); const y=Math.random()*160; c.moveTo(0,y); c.lineTo(512,y+(Math.random()-.5)*6); c.stroke(); }
    c.font='700 76px "Amatic SC",Georgia,serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#2f1b0c'; c.fillText('THE FIREFLY GATE',258,84,470);   // carved shadow
    c.fillStyle='#e9c98a'; c.fillText('THE FIREFLY GATE',255,80,470); });
  const face=new THREE.MeshLambertMaterial({map:tex});
  add(scene,box(.28,2.2,.28),wood,x+2.3,1.1,z-2.25,.3); add(scene,box(.28,2.2,.28),wood,x+4.7,1.1,z-2.25,.3);
  const board=add(scene,box(2.8,.9,.14),[wood,wood,wood,wood,face,face],x+3.5,2.1,z-2);
  spots.push({x:x+3.5,z:z-2,r:2.6,label:'READ SIGN',action:()=>toast('West: her story and skills · North: projects · Across the river: art and memories',7000)});
}
