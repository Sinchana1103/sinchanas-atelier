import * as THREE from 'three';
import {add,box,cyl,ball,mat,label} from './common.js';
import {PLACES,landHeight} from '../world/terrain.js';
import {projects} from '../../data/projects.js';
import {showProject,toast,open} from '../core/ui.js';
import {chime} from '../core/audio.js';
export function createVault({scene,spots,player}){
  const {x,z}=PLACES.vault, y=landHeight(x,z);
  add(scene,cyl(7.6,8,.25,48),mat('#71807a'),x,-.06,z);
  const rings=[[7,.14],[5.6,.1],[4,.14],[2.4,.1]].map(([r,w],n)=>{
    const g=new THREE.Group(), m=new THREE.MeshBasicMaterial({color:'#38423f'});
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r,w,6,64).rotateX(Math.PI/2),m));
    for(let i=0;i<8+n*2;i++){ const a=i/(8+n*2)*6.283, rune=new THREE.Mesh(box(.18,.05,.55),m); rune.position.set(Math.cos(a)*(r-.6),0,Math.sin(a)*(r-.6)); rune.rotation.y=-a+(i%3); g.add(rune); }
    g.position.set(x,y+.1,z); scene.add(g); return {g,m,n}; });
  const starMat=new THREE.MeshBasicMaterial({color:'#38423f'});
  for(let i=0;i<4;i++){ const s=add(scene,box(.25,.05,2.6),starMat,x,.1,z); s.rotation.y=i*.785; }
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.4,2,14,24,1,true),new THREE.MeshBasicMaterial({color:'#8ffff0',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  beam.position.set(x,y+7,z); scene.add(beam);
  const chest=new THREE.Group(); const body=new THREE.Mesh(box(1.6,.8,1),mat('#7a4a28')); chest.add(body);
  const lid=new THREE.Group(); lid.position.set(0,.4,-.5); const top=new THREE.Mesh(box(1.7,.35,1.05),mat('#c79a3c',{emissive:'#3a2a00'})); top.position.set(0,.18,.5); lid.add(top); chest.add(lid);
  chest.position.set(x,y-2,z); chest.visible=false; scene.add(chest);
  label(scene,'The Artifact Vault',x,6,z-7);
  let active=-1, opened=-1; const items=[];
  const spot={x,z,r:0,label:'OPEN ARTIFACT',action(){ opened=0; spot.r=0; chime([392,523,659,880,1175]);
    if(!projects.length){ setTimeout(()=>open('<h2>The Artifact Vault</h2><p>Projects are coming soon.</p>'),1200); return; }
    projects.forEach((p,i)=>{ const a=i/projects.length*6.283+.4, px=x+Math.cos(a)*4.5, pz=z+Math.sin(a)*4.5;
      const gem=add(scene,ball(.45,0),mat('#8ffff0',{emissive:'#2aa89a'}),px,2,pz); items.push(gem);
      label(scene,p.title,px,3.1,pz);
      spots.push({x:px,z:pz,r:2,label:'VIEW '+p.title.toUpperCase(),action:()=>showProject(p)}); });
    toast('Walk up to an artifact to see its project.'); }};
  spots.push(spot);
  return (t,dt)=>{
    if(active<0 && Math.hypot(player.group.position.x-x,player.group.position.z-z)<2){ active=0; chime([196,294,392,587]); }
    if(active>=0){ active+=dt;
      rings.forEach(r=>{ if(active>r.n*.8){ r.m.color.lerp(new THREE.Color('#7ffff0'),dt*3); r.g.rotation.y+=dt*.3*(r.n%2?-1:1); } });
      if(active>3){ starMat.color.set('#fff3a0'); beam.material.opacity=Math.min(.22,beam.material.opacity+dt*.2); chest.visible=true;
        chest.position.y=THREE.MathUtils.damp(chest.position.y,y+1.3+Math.sin(t*1.5)*.15,2,dt); }
      if(active>4 && opened<0) spot.r=3.5; }
    if(opened>=0){ opened+=dt; lid.rotation.x=Math.max(-2,-opened*3); items.forEach((g,i)=>{ g.rotation.y=t; g.position.y=y+2+Math.sin(t*2+i)*.2; }); }
  };
}
