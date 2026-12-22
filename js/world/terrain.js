import * as THREE from 'three';
import {toon, strokeTex} from './painterly.js';
export const WATER_Y=0, LIMIT=78;
export const riverX = z => 19 + 6*Math.sin(z/17);
export const POND = {x:-15, z:12, r:9};
export const BRIDGES = [22,-22];
const RIVER_W=5;
export const solids=[];                       // {x,z,r} circles the character cannot cross
export const PLACES = {
  gate:{x:0,z:34,name:'The Firefly Gate'}, origin:{x:-38,z:24,name:'The Origin Tree'}, grove:{x:-38,z:-24,name:'The Enchanted Grove'},
  vault:{x:-4,z:-46,name:'The Artifact Vault'}, sanctuary:{x:46,z:-26,name:"The Artist's Sanctuary"},
  memory:{x:46,z:24,name:'The Memory Hall'}, flame:{x:-4,z:-10,name:'The Eternal Flame'} };

const smooth=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
const waterDistance = (x,z) => Math.min(Math.abs(x-riverX(z))-RIVER_W, Math.hypot(x-POND.x,z-POND.z)-POND.r);
export const bridgeH = dx => 1.1+1.7*Math.cos(dx/8*Math.PI/2);
export const bridgeAt = (x,z) => BRIDGES.find(b=>Math.abs(z-b)<2.2 && Math.abs(x-riverX(b))<8);
export const onBridge = (x,z) => !!bridgeAt(x,z);
export const rawWater = (x,z) => waterDistance(x,z)<0;
export const deck = {on:false};     // true only while walking ON a bridge (never when swimming into one)
export function updateDeck(x,z){
  const b=bridgeAt(x,z);
  if(b===undefined){ deck.on=false; return; }
  if(!deck.on && !rawWater(x,z) && Math.abs(x-riverX(b))>=6.6 && Math.abs(z-b)<1.5) deck.on=true;
}
export const isWater = (x,z) => rawWater(x,z) && !(deck.on && onBridge(x,z));

export function landHeight(x,z){
  let h = 1 + .7*Math.sin(x*.07)*Math.cos(z*.06) + .25*Math.sin(x*.19+z*.13);
  let flat=0;
  for(const p of Object.values(PLACES)) flat=Math.max(flat, 1-smooth(7,14,Math.hypot(x-p.x,z-p.z)));
  h = h*(1-flat)+1*flat;
  h += smooth(66,88,Math.hypot(x,z))*9;                                     // hills around the edge
  const d=waterDistance(x,z);
  return d<0 ? -.2-2*smooth(0,3,-d) : -.2+(h+.2)*smooth(0,3.5,d);
}
export function groundHeight(x,z){
  if(deck.on){ const b=bridgeAt(x,z); if(b!==undefined) return Math.max(landHeight(x,z), bridgeH(x-riverX(b))); }
  return landHeight(x,z);
}
export function blocked(x,z){
  if(Math.hypot(x,z)>LIMIT || z<-66) return true;
  const b=bridgeAt(x,z);
  if(b!==undefined){
    if(deck.on && Math.abs(z-b)>1.5) return true;                              // railings
    if(!deck.on && !rawWater(x,z) && Math.abs(x-riverX(b))<6.6) return true;   // stone abutment
  }
  return solids.some(s=>Math.hypot(x-s.x,z-s.z)<s.r);
}

export function createTerrain(scene){
  const g=new THREE.PlaneGeometry(200,200,200,200).rotateX(-Math.PI/2);
  const ground=strokeTex('#f2f2e6',['#ffffff','#d5dcc0','#fffbe0','#c4ccb4'],12); ground.repeat.set(30,30);
  const p=g.attributes.position, col=[], c=new THREE.Color();
  const grassA=new THREE.Color('#5f9e3f'), grassB=new THREE.Color('#c7d84a'), deep=new THREE.Color('#2e6b4a'),
        path=new THREE.Color('#c9a574'), bed=new THREE.Color('#2b6660');
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), z=p.getZ(i), h=landHeight(x,z); p.setY(i,h);
    c.copy(grassA).lerp(grassB, smooth(-.2,1,Math.sin(x*.13)*Math.cos(z*.11)+.3*Math.sin(x*.5+z*.4)));
    c.lerp(deep, smooth(.3,1,Math.sin(x*.05+2)*Math.sin(z*.08)));
    const d=pathDistance(x,z); if(d<2) c.lerp(path, 1-smooth(1,2,d));
    if(h<.15) c.lerp(bed, smooth(.15,-.5,h)||1);
    col.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals();
  const m=new THREE.Mesh(g,toon('#ffffff',{vertexColors:true,map:ground})); m.receiveShadow=true; scene.add(m);
}
const {gate,origin,grove,vault,sanctuary,memory,flame}=PLACES;
const west=b=>({x:riverX(b)-8,z:b}), east=b=>({x:riverX(b)+8,z:b});
const PATHS=[[gate,flame],[gate,origin],[origin,grove],[grove,vault],[vault,flame],[gate,west(22)],[west(22),east(22)],[east(22),memory],
  [flame,west(-22)],[west(-22),east(-22)],[east(-22),sanctuary],[sanctuary,memory]];
export function pathDistance(x,z){
  let best=99;
  for(const [a,b] of PATHS){ const vx=b.x-a.x, vz=b.z-a.z, t=Math.min(1,Math.max(0,((x-a.x)*vx+(z-a.z)*vz)/(vx*vx+vz*vz)));
    best=Math.min(best, Math.hypot(x-a.x-vx*t, z-a.z-vz*t)); }
  return best;
}
