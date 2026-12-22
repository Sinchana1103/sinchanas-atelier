import * as THREE from 'three';
import {models} from '../core/assets.js';
import {input} from '../core/input.js';
import {groundHeight, isWater, blocked, updateDeck, deck, WATER_Y} from '../world/terrain.js';

export class Player {
  constructor(scene){
    this.group=new THREE.Group(); scene.add(this.group);
    this.vy=0; this.vx=0; this.vz=0; this.y=0; this.swimming=false; this.actions={};
    const gltf=models.character; if(!gltf) throw new Error('assets/character/character.glb is missing');
    const model=gltf.scene;
    model.updateMatrixWorld(true);
    let min=Infinity, max=-Infinity; const v=new THREE.Vector3();
    model.traverse(o=>{ if(o.isBone){ o.getWorldPosition(v); min=Math.min(min,v.y); max=Math.max(max,v.y); }
      if(o.isMesh){ o.frustumCulled=false; o.castShadow=true; }});
    const wrap=new THREE.Group(); wrap.add(model); wrap.scale.setScalar(1.75/(max-min)); model.position.y-=min;
    this.group.add(wrap);
    this.mixer=new THREE.AnimationMixer(model);
    for(const c of gltf.animations) this.actions[c.name]=this.mixer.clipAction(c);
    this.play('idle');
  }
  play(name){
    if(this.current===name || !this.actions[name]) return;
    const next=this.actions[name].reset().play();
    if(this.current) this.actions[this.current].crossFadeTo(next,.35,true);
    this.current=name;
  }
  teleport(x,z,face=0){ this.group.position.set(x, groundHeight(x,z), z); this.y=this.group.position.y; this.vy=this.vx=this.vz=0; this.swimming=false; deck.on=false; this.group.rotation.y=face; }
  update(dt){
    const p=this.group.position, f=input.y, s=input.x, len=Math.min(1,Math.hypot(f,s));
    updateDeck(p.x,p.z);
    this.swimming = isWater(p.x,p.z) && this.y < WATER_Y+.3;
    // ease in and out instead of starting and stopping abruptly
    let tx=0, tz=0;
    if(len>.08){
      const sin=Math.sin(input.yaw), cos=Math.cos(input.yaw);
      let dx=-sin*f+cos*s, dz=-cos*f-sin*s; const d=Math.hypot(dx,dz); dx/=d; dz/=d;
      const speed=(this.swimming?(input.run?4:2.6):(input.run?7:2.6))*len; tx=dx*speed; tz=dz*speed;
      let turn=Math.atan2(dx,dz)-this.group.rotation.y; turn=Math.atan2(Math.sin(turn),Math.cos(turn));
      this.group.rotation.y+=turn*(1-Math.exp(-12*dt));
    }
    this.vx=THREE.MathUtils.damp(this.vx,tx,10,dt); this.vz=THREE.MathUtils.damp(this.vz,tz,10,dt);
    const nx=p.x+this.vx*dt, nz=p.z+this.vz*dt;
    if(!blocked(nx,p.z)) p.x=nx;
    if(!blocked(p.x,nz)) p.z=nz;
    const ground=groundHeight(p.x,p.z);
    if(isWater(p.x,p.z) && this.y<=WATER_Y+.3){
      this.vy=0; this.y=THREE.MathUtils.damp(this.y, WATER_Y-(len>.08?.65:1.2), 6, dt);
      this.play(len>.08?'swim':'tread');
    } else {
      const floor=ground;
      if(input.jump && this.y<=floor+.05) this.vy=6;
      this.vy-=16*dt; this.y+=this.vy*dt;
      if(this.y<=floor+.02){ this.y=THREE.MathUtils.damp(this.y,floor,20,dt); this.vy=0; }
      this.play(len>.08?(input.run?'run':'walk'):'idle');
    }
    input.jump=false; p.y=this.y; this.mixer.update(dt);
  }
}
