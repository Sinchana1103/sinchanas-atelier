import * as THREE from 'three';
import {add,box,mat,label} from './common.js';
import {PLACES,landHeight,solids} from '../world/terrain.js';
import {contacts} from '../../data/contacts.js';
import {open,toast} from '../core/ui.js';
import {chime} from '../core/audio.js';
import {toon} from '../world/painterly.js';
import {sprite} from '../world/particles.js';

const flameMaterial=seed=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,
  uniforms:{time:{value:0},power:{value:0},seed:{value:seed}},
  vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`uniform float time,power,seed; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.1;a*=.5;}return v;}
    void main(){
      float T=time+seed, y=vUv.y, x=(vUv.x-.5)*2.;
      float nz=fbm(vec2(vUv.x*3.+seed,y*2.-T*2.4))-.5;
      x+=nz*y*1.5+sin(T*3.+y*5.)*.07*y;
      float w=pow(1.-y,.85)*.8*(1.+.22*sin(y*9.+T*4.));
      float shape=1.-smoothstep(w*.86,w,abs(x));
      float tongue=fbm(vec2(vUv.x*5.,y*4.-T*3.6));
      float body=shape*smoothstep(0.,.06,y)*(1.-smoothstep(.5,.98,y+tongue*.5));
      float core=smoothstep(.45,.0,abs(x)/(w+.001))*(1.-y*.85);
      vec3 col=mix(vec3(.95,.18,.02),vec3(1.,.62,.1),smoothstep(0.,.6,core+tongue*.25));
      col=mix(col,vec3(1.,.96,.75),smoothstep(.5,.95,core)*(1.-y));
      float a=clamp(body*1.7,0.,1.)*power;
      gl_FragColor=vec4(col*a*1.6,a);
    }`});

export function createFlame({scene,spots,state}){
  const {x,z}=PLACES.flame, y=landHeight(x,z), stone=mat('#5b6561');
  // carved stone brazier
  const prof=[[0,0],[.9,0],[.75,.3],[.55,.7],[.5,1],[.85,1.45],[1.25,1.75],[1.35,1.95],[1.15,1.95],[1.0,1.75],[.2,1.65],[0,1.65]].map(([r,h])=>new THREE.Vector2(r,h));
  const bowl=new THREE.Mesh(new THREE.LatheGeometry(prof,20),toon('#6c7873',{side:THREE.DoubleSide})); bowl.position.set(x,y,z); bowl.castShadow=true; scene.add(bowl); solids.push({x,z,r:1.4});
  const coals=new THREE.Mesh(new THREE.SphereGeometry(.9,12,8).scale(1,.35,1),new THREE.MeshBasicMaterial({color:'#1b1210'})); coals.position.set(x,y+1.7,z); scene.add(coals);
  const pillars=contacts.map((c,i)=>{ const a=i/5*6.283-1.57, px=x+Math.cos(a)*6.5, pz=z+Math.sin(a)*6.5;
    add(scene,box(1,1.8,1),stone,px,.9,pz,.8);
    const m=new THREE.MeshBasicMaterial({color:'#2d3533'}); add(scene,new THREE.OctahedronGeometry(.45),m,px,2.5,pz);
    return {c,m,px,pz}; });
  const light=new THREE.PointLight('#ff8a2a',0,36); light.position.set(x,y+3,z); scene.add(light);

  // sharp, shader-drawn flames: one tall central flame and four tongues
  const fire=new THREE.Group(); fire.position.set(x,y+1.7,z); fire.visible=false; scene.add(fire);
  const mats=[], tongue=(ox,oz,sc,seed)=>{ const m=flameMaterial(seed); mats.push(m);
    for(let k=0;k<3;k++){ const p=new THREE.Mesh(new THREE.PlaneGeometry(1.7*sc,3.4*sc).translate(0,1.7*sc,0),m); p.rotation.y=k*Math.PI/3+seed; p.position.set(ox,0,oz); fire.add(p); } };
  tongue(0,0,1,0); tongue(.45,0,.55,3.1); tongue(-.4,.2,.6,5.7); tongue(.1,-.45,.5,8.3); tongue(-.1,.45,.45,11.9);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:sprite,color:'#ff9a3c',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending})); glow.scale.set(4.5,4.5,1); glow.position.y=1.3; fire.add(glow);
  const N=70, ep=new Float32Array(N*3), es=[]; for(let i=0;i<N;i++) es.push({a:Math.random()*6.28,r:Math.random()*.7,t:Math.random()*4,sp:.6+Math.random()});
  const eg=new THREE.BufferGeometry(); eg.setAttribute('position',new THREE.BufferAttribute(ep,3));
  const embers=new THREE.Points(eg,new THREE.PointsMaterial({color:'#ffb347',size:.07,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); embers.frustumCulled=false; fire.add(embers);
  const wave=new THREE.Mesh(new THREE.RingGeometry(.9,1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffd873',transparent:true,opacity:0,side:THREE.DoubleSide}));
  wave.position.set(x,y+.15,z); scene.add(wave);
  label(scene,'The Eternal Flame',x,6.5,z);

  let lit=-1, shown=0;
  const spot={x,z,r:3.6,label:'IGNITE THE FLAME',action(){ lit=0; spot.r=0; fire.visible=true; state.flameLit=true; coals.material.color.set('#ff4a12'); chime([262,330,392,523,659]); }};
  spots.push(spot);
  return (t,dt)=>{
    if(lit<0) return;
    lit+=dt; const power=Math.min(1,lit/1.4), fl=1+Math.sin(t*13)*.06+Math.sin(t*23.7)*.04;
    mats.forEach(m=>{ m.uniforms.time.value=t; m.uniforms.power.value=power; });
    fire.children.forEach(c=>{ if(c.isMesh) c.scale.set(1,fl,1); });
    glow.material.opacity=.28*power*fl; light.intensity=(55*power)*(fl+Math.sin(t*31)*.05);
    for(let i=0;i<N;i++){ const e=es[i]; e.t+=dt*e.sp; if(e.t>3.2){ e.t=0; e.a=Math.random()*6.28; e.r=Math.random()*.7; }
      ep[i*3]=Math.cos(e.a)*e.r+Math.sin(t*2+i)*.2*e.t; ep[i*3+1]=.2+e.t*1.3; ep[i*3+2]=Math.sin(e.a)*e.r+Math.cos(t*1.7+i)*.2*e.t; }
    eg.attributes.position.needsUpdate=true;
    wave.scale.setScalar(1+lit*6); wave.material.opacity=Math.max(0,.8-lit*.4);
    while(shown<pillars.length && lit>.8+shown*.5){ const p=pillars[shown++]; p.m.color.set('#ffe08a'); label(scene,p.c.icon+'  '+p.c.name,p.px,3.5,p.pz);
      spots.push({x:p.px,z:p.pz,r:2.2,label:'OPEN '+p.c.name.toUpperCase(),action(){
        const u=p.c.url; if(!u) return toast(p.c.name+' link coming soon.');
        if(/^mailto:/i.test(u)) location.href=u;
        else if(/^https?:/i.test(u)) window.open(u,'_blank','noopener');
        else toast('That link is not valid yet.'); }});
      chime([523+shown*90]); }
  };
}
