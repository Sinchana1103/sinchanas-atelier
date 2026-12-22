// A small wooden rowing boat: pointed bow, ribs, plank seats, oars and a lantern post.
import * as THREE from 'three';
import {toon, canvasTex} from './painterly.js';
const L0=-2, L1=2.4;
const W=t=>.95*Math.pow(Math.max(0,1-Math.pow(t,2.4)),.6)*(.6+.4*Math.min(1,t*4));
const D=t=>.5*(1-Math.pow(t,2.5)), H=t=>.5+.4*Math.pow(t,3);
export function buildBoat(){
  const g=new THREE.Group();
  const tex=canvasTex(256,256,c=>{ c.fillStyle='#8f5f38'; c.fillRect(0,0,256,256);
    for(let i=0;i<9;i++){ c.fillStyle=['#a06c40','#83552f','#9a6a3e'][i%3]; c.fillRect(i*28,0,26,256); c.fillStyle='#3d2314'; c.fillRect(i*28+26,0,3,256); }
    c.fillStyle='#4f8f7a55'; for(let i=0;i<40;i++) c.fillRect(Math.random()*256,Math.random()*256,14,3); });
  const wood=toon('#ffffff',{map:tex,side:THREE.DoubleSide}), dark=toon('#4a2a18');
  // a closed, thick-walled hull: outer skin, inner skin, rim and a floor, so no water shows through
  const N=26, M=12, pos=[], uv=[], idx=[], K=2*(M+1), wall=.09;
  for(let i=0;i<=N;i++){ const t=i/N, z=L0+t*(L1-L0), w=Math.max(W(t),.03), wi=Math.max(w-wall,w*.35);
    for(let j=0;j<=M;j++){ const a=j/M*2-1; pos.push(a*w,-D(t)+(H(t)+D(t))*Math.pow(Math.abs(a),1.7),z); uv.push(j/M*2,t*2); }
    for(let j=M;j>=0;j--){ const a=j/M*2-1; pos.push(a*wi,-D(t)+.1+(H(t)+D(t)-.1)*Math.pow(Math.abs(a),1.7),z); uv.push(j/M*2,t*2); } }
  for(let i=0;i<N;i++) for(let k=0;k<K;k++){ const a0=i*K+k, a1=i*K+(k+1)%K, b0=(i+1)*K+k, b1=(i+1)*K+(k+1)%K; idx.push(a0,a1,b0,a1,b1,b0); }
  const hull=new THREE.BufferGeometry(); hull.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); hull.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); hull.setIndex(idx); hull.computeVertexNormals();
  g.add(new THREE.Mesh(hull,wood));
  const transom=new THREE.Mesh(new THREE.BoxGeometry(2*W(0)+.04,H(0)+D(0),.1),wood); transom.position.set(0,(H(0)-D(0))/2,L0-.02); g.add(transom);
  const rim=[]; for(let i=0;i<=N;i++){ const t=i/N; rim.push(new THREE.Vector3(-W(t),H(t),L0+t*(L1-L0))); }
  for(let i=N-1;i>=1;i--){ const t=i/N; rim.push(new THREE.Vector3(W(t),H(t),L0+t*(L1-L0))); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim,true),120,.06,6,true),dark));
  const part=(geo,m,x,y,z)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); g.add(o); return o; };
  for(const t of [.16,.4,.64]) part(new THREE.BoxGeometry(2*W(t)*.96,.07,.42),wood,0,.12,L0+t*(L1-L0));
  for(let i=1;i<N;i+=2){ const t=i/N; part(new THREE.BoxGeometry(2*W(t)*.9,.04,.05),dark,0,-D(t)+.13,L0+t*(L1-L0)); }   // ribs
  part(new THREE.BoxGeometry(.9,.03,3.4),dark,0,-D(.4)+.12,.1);
  for(const s of [-1,1]){                                                       // oars resting across the seats
    const oar=new THREE.Group(); const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.018,.022,2.1,6).rotateZ(Math.PI/2),dark); oar.add(shaft);
    const blade=new THREE.Mesh(new THREE.BoxGeometry(.5,.03,.18),wood); blade.position.x=s*1.15; oar.add(blade);
    oar.position.set(0,.42,L0+(s>0?.32:.5)*(L1-L0)); oar.rotation.y=s*.18; oar.rotation.z=s*.12; g.add(oar); }
  part(new THREE.CylinderGeometry(.025,.025,.4,6),dark,0,H(.88)+.2,L0+.88*(L1-L0));
  const lampMat=new THREE.MeshBasicMaterial({color:'#ffd873'});
  const lamp=part(new THREE.SphereGeometry(.11,12,10).scale(1,1.3,1),lampMat,0,H(.88)+.5,L0+.88*(L1-L0));
  const light=new THREE.PointLight('#ffc861',5,8); light.position.copy(lamp.position); g.add(light);
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  return g;
}
