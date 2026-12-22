import * as THREE from 'three';
import {add,cyl,ball,mat,label} from './common.js';
import {PLACES} from '../world/terrain.js';
import {skills} from '../../data/skills.js';
import {showSkills} from '../core/ui.js';
export function createGrove({scene,spots}){
  const {x,z}=PLACES.grove;
  add(scene,cyl(.8,1.6,7),mat('#5a4a5c'),x,3.5,z,1.7);
  add(scene,ball(3.8,2),mat('#4fd6b4',{emissive:'#1f7f70'}),x,8.5,z);
  const l=new THREE.PointLight('#7ffff0',40,20); l.position.set(x,6,z+3); scene.add(l);
  const colors=['#7ffff0','#ffd873','#ff9ad5','#b79bff','#ff9a62','#9dff8a'];
  Object.keys(skills).forEach((name,i)=>{ const a=i/Object.keys(skills).length*6.283+.5, px=x+Math.cos(a)*8, pz=z+Math.sin(a)*8;
    add(scene,cyl(.6,.8,1.6,6),mat('#6f837c'),px,.8,pz,.8);
    add(scene,ball(.5,0),mat(colors[i%6],{emissive:colors[i%6]}),px,2.2,pz);
    label(scene,name,px,3.3,pz);
    spots.push({x:px,z:pz,r:2.6,label:name.toUpperCase(),action:()=>showSkills(name)}); });
  label(scene,'The Enchanted Grove',x,13,z);
}
