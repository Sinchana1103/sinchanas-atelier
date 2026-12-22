import * as THREE from 'three';
import {loadAll} from './core/assets.js';
import {initInput, input, readMove, releaseInput} from './core/input.js';
import {startAudio, setVolume, setMusicVolume, setWaterNearness, settings, musicSettings} from './core/audio.js';
import {drawPoster} from './core/poster.js';
import * as ui from './core/ui.js';
import {Player} from './character/player.js';
import {createTerrain, riverX, PLACES, groundHeight} from './world/terrain.js';
import {createWater, waterTime} from './world/water.js';
import {createVegetation, windTime} from './world/vegetation.js';
import {createParticles} from './world/particles.js';
import {createBoat} from './world/boat.js';
import {createScenery} from './world/scenery.js';
import {createDarkGrove, darkAmount} from './world/darkgrove.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {createGate} from './locations/gate.js';
import {createOrigin} from './locations/origin.js';
import {createGrove} from './locations/grove.js';
import {createVault} from './locations/vault.js';
import {createSanctuary} from './locations/sanctuary.js';
import {createMemory} from './locations/memory.js';
import {createFlame} from './locations/flame.js';

const $=id=>document.getElementById(id);
const low = matchMedia('(pointer:coarse)').matches || innerWidth<800;
const renderer=new THREE.WebGLRenderer({canvas:$('game'),antialias:!low,powerPreference:'high-performance'});
let glow=true, composer;
const quality=q=>{ glow=q!=='low'; renderer.setPixelRatio(Math.min(devicePixelRatio,q==='high'?2:q==='medium'?1.3:.9)); renderer.shadowMap.enabled=q==='high'; renderer.setSize(innerWidth,innerHeight,false); composer?.setPixelRatio(renderer.getPixelRatio()); composer?.setSize(innerWidth,innerHeight); };
quality(low?'medium':'high');
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,600);
addEventListener('resize',()=>{ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight,false); composer?.setSize(innerWidth,innerHeight); });

// sky: golden by day, pink and purple around the Eternal Flame
const dusk={value:0}, day=new THREE.Color('#b9d3a0'), eve=new THREE.Color('#050f0c'); let dark=0;
scene.fog=new THREE.FogExp2(day.clone(),.017);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(300,32,16), new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{dusk},
  vertexShader:'varying vec3 p; void main(){p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float dusk; varying vec3 p; void main(){ float h=max(p.y,0.);
    vec3 d=mix(vec3(1.,.82,.48),vec3(.25,.6,.68),smoothstep(0.,.5,h));
    vec3 e=mix(vec3(.04,.08,.08),vec3(.01,.02,.04),smoothstep(0.,.55,h));
    float c=sin(p.x*9.+sin(p.z*7.))*sin(p.z*11.+p.y*20.);
    gl_FragColor=vec4(mix(d,e,dusk)+smoothstep(.3,1.,c)*.09*(1.-h),1.);
    #include <colorspace_fragment>
  }`})));
const hemi=new THREE.HemisphereLight('#fff1cf','#355a63',1.7); scene.add(hemi);
const carry=new THREE.PointLight('#ffc48a',0,11); scene.add(carry);
const sun=new THREE.DirectionalLight('#ffd27a',2.4); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,far:90}); scene.add(sun,sun.target);

composer=new EffectComposer(renderer); composer.addPass(new RenderPass(scene,camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.32,.7,.82)); composer.addPass(new OutputPass());
quality(low?'medium':'high');
let player, boat, grove, updaters=[], playing=false, intro=0; const state={flameLit:false}; const spots=[];

try { await loadAll(p=>$('pct').textContent=Math.round(p*100)+'%');
  createTerrain(scene); createWater(scene); createVegetation(scene,low);
  player=new Player(scene); player.teleport(PLACES.gate.x,PLACES.gate.z,Math.PI);
  const world={scene,spots,player,state}; 
  grove=createDarkGrove(scene,low); 
  updaters=[createParticles(scene,low),createScenery(scene),...[createGate,createOrigin,createGrove,createVault,createSanctuary,createMemory,createFlame].map(f=>f(world)).filter(Boolean)];
  boat=createBoat(scene,player,spots);
  if(location.hash==='#debug') window.dbg={player,input,state,PLACES,info:()=>({dark,hemi:hemi.intensity,fog:scene.fog.density})};
  initInput($('game'), ()=>{ if(ui.isOpen()) ui.close(); else if(playing) pause(); });
  $('loading').hidden=true; $('title').hidden=false;
} catch(e){ console.error(e); $('loading').textContent='Could not load the world: '+e.message; }

const ARRIVE={gate:[0,0],origin:[1,4],grove:[0,11],vault:[0,10],sanctuary:[0,7],memory:[0,5],flame:[0,2.7]};
function go(where){
  startAudio(); ui.close(); if(boat.riding) boat.leave();
  const first=!playing; playing=true; $('title').hidden=true; $('hud').hidden=false; input.enabled=true; document.activeElement?.blur();
  const key=where==='play'?'gate':where, p=PLACES[key], [ox,oz]=ARRIVE[key];
  player.teleport(p.x+ox,p.z+oz,Math.PI); input.yaw=0; input.pitch=.22; snap=!(where==='play'&&first);
  $('fade').animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-out'});
  if(where==='play' && first){ intro=3.5; ui.toast("Welcome to my world. Explore, discover and see what I create.",5000);
    setTimeout(()=>playing&&ui.toast(document.body.classList.contains('touch')?'Joystick to move · drag to look · Act to interact':'WASD move · Shift run · Space jump · E interact · drag to look · Esc map',7000),5200); }
  else ui.toast(p.name);
}
const MAP=[['gate','Home','The Firefly Gate'],['origin','About','The Origin Tree'],['grove','Skills','The Enchanted Grove'],['vault','Projects','The Artifact Vault'],['sanctuary','Art Gallery',"The Artist's Sanctuary"],['memory','Resume','The Memory Hall'],['flame','Contact','The Eternal Flame']];
function pause(){
  ui.open(`<h2>Paused</h2><h3>Forest map</h3><div class="cards">${MAP.map(([k,a,b])=>`<button class="card" data-to="${k}"><b>${a}</b><br><small>${b}</small></button>`).join('')}</div>
   <h3>Sound</h3><label>Sound effects and ambience<input id="vol" type="range" min="0" max="1" step=".05" value="${settings.volume}"></label>
   <label>Music volume<input id="mus" type="range" min="0" max="1" step=".05" value="${musicSettings.volume}"></label>
   <h3>Graphics</h3><button class="btn" data-q="low">Low</button><button class="btn" data-q="medium">Medium</button><button class="btn" data-q="high">High</button>
   <h3>Camera</h3><label>Camera speed<input id="sens" type="range" min=".4" max="2.2" step=".1" value="${input.sens}"></label><label><input id="invy" type="checkbox" ${input.invY?'checked':''}> Invert vertical look</label>
   <h3>Controls</h3><p>Computer: WASD or arrow keys to move, Shift to run, Space to jump, E to interact, drag the mouse to look, Esc for this menu.</p><p>Phone: joystick to move, drag the right side of the screen to look, Run, Act and Jump buttons.</p>
   <p><button class="btn" data-to="resume">Resume game</button><button class="btn" data-to="title">Return to title screen</button></p>`);
  $('vol').oninput=e=>setVolume(+e.target.value); $('mus').oninput=e=>setMusicVolume(+e.target.value);
  $('sens').oninput=e=>input.sens=+e.target.value; $('invy').onchange=e=>input.invY=e.target.checked;
}
$('menuBtn').onclick=pause;
$('content').addEventListener('click',e=>{
  const q=e.target.closest('[data-q]'); if(q) return quality(q.dataset.q);
  const b=e.target.closest('[data-to]'); if(!b) return;
  if(b.dataset.to==='resume') return ui.close();
  if(b.dataset.to==='title'){ ui.close(); playing=false; input.enabled=false; releaseInput(); if(boat.riding) boat.leave(); $('hud').hidden=true; $('title').hidden=false; return; }
  go(b.dataset.to);
});
$('title').addEventListener('click',e=>{ const b=e.target.closest('[data-go]'); if(!b) return; const w=b.dataset.go; startAudio();
  if(w==='credits') return ui.showCredits();
  if(w==='options') return pause();
  if(w==='exit') return ui.open('<h2>Leaving so soon?</h2><p>Thank you for visiting. You can close this tab whenever you like, or return to the forest.</p>');
  go(w); });

const clock=new THREE.Clock(), look=new THREE.Vector3(), want=new THREE.Vector3(); let current=null, snap=false;
renderer.setAnimationLoop(()=>{
  if(!player) return;
  const dt=Math.min(clock.getDelta(),.05), t=clock.elapsedTime, pos=player.group.position;
  waterTime.value=windTime.value=t; readMove();
  if(!ui.isOpen()){ if(!boat.riding) player.update(dt); boat.update(dt,t); }
  grove?.update(t,dt,player,state.flameLit && dark>.5);
  updaters.forEach(u=>u(t,dt));

  // nearest interaction
  current=null; let best=1e9;
  if(playing && !ui.isOpen() && !boat.riding) for(const s of spots){ const d=Math.hypot(pos.x-s.x,pos.z-s.z); if(s.r && d<s.r && d<best){best=d;current=s;} }
  const text=boat.arrived?'[E] LEAVE BOAT':current?'[E] '+current.label:'';
  $('prompt').hidden=!text||!playing; if(text && $('prompt').textContent!==text) $('prompt').textContent=text;
  if(input.act){ input.act=false; current?.action(); }

  // camera
  if(!playing){ camera.position.set(9+Math.sin(t*.12)*.8, 3.6+Math.sin(t*.17)*.25, 33); camera.lookAt(16,3.2,13); }
  else {
    const d=boat.riding?11:7.5;
    want.set(pos.x+Math.sin(input.yaw)*Math.cos(input.pitch)*d, pos.y+1.5+Math.sin(input.pitch)*d, pos.z+Math.cos(input.yaw)*Math.cos(input.pitch)*d);
    want.y=Math.max(want.y, groundHeight(want.x,want.z)+1.6, .8);
    if(intro>0){ intro-=dt; camera.position.lerp(want,dt*1.2); } else camera.position.lerp(want,snap?1:1-Math.exp(-7*dt));
    look.lerp(want.set(pos.x,pos.y+1.6,pos.z), snap||look.distanceTo(want)>8?1:1-Math.exp(-14*dt)); snap=false; camera.lookAt(look);
    const name=Object.values(PLACES).find(p=>Math.hypot(pos.x-p.x,pos.z-p.z)<13)?.name||''; if($('place').textContent!==name) $('place').textContent=name;
  }
  // the canopy around the Eternal Flame is dark; everything returns to normal ~12 steps after leaving it
  dark+=((playing?darkAmount(pos.x,pos.z):0)-dark)*(1-Math.exp(-2.5*dt)); dusk.value=dark;
  scene.fog.color.copy(day).lerp(eve,dark); scene.fog.density=.017+.04*dark;
  hemi.intensity=1.7-1.62*dark; sun.intensity=2.4-2.38*dark; carry.intensity=10*dark; carry.position.set(pos.x,pos.y+3,pos.z);
  sun.position.set(pos.x-14,22,pos.z+10); sun.target.position.copy(pos);
  setWaterNearness(Math.max(0,1-Math.abs(pos.x-riverX(pos.z))/22));
  if(glow) composer.render(dt); else renderer.render(scene,camera);
});
