import * as THREE from 'three';
import {riverX, POND, BRIDGES, bridgeH} from './terrain.js';
import {toon, canvasTex} from './painterly.js';
import {lantern} from './scenery.js';
export const waterTime={value:0};

function waterMaterial(flow){
  return new THREE.ShaderMaterial({ transparent:true, side:THREE.DoubleSide, fog:false,
    uniforms:{time:waterTime, flow:{value:flow}},
    vertexShader:`uniform float time; varying vec3 w; varying vec2 vUv;
      void main(){ vUv=uv; vec3 p=position; vec4 q=modelMatrix*vec4(p,1.);
      q.y+=sin(q.x*1.3+time*1.6)*.03+sin(q.z*.9+time*2.)*.04; w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`,
    fragmentShader:`uniform float time, flow; varying vec3 w; varying vec2 vUv;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){
        vec2 p = flow>1.5 ? vec2(vUv.x*24., vUv.y*4.+time*3.) : vec2(w.x*.8, w.z*.35-time*flow);
        float a=n(p+n(p*1.7+time*.3)), foam=smoothstep(.68,.74,a);
        vec3 c=mix(vec3(.03,.36,.42),vec3(.16,.72,.68),smoothstep(.2,.7,a));
        vec3 view=normalize(cameraPosition-w); c=mix(c,vec3(.75,.85,.8),pow(1.-abs(view.y),4.)*.6);
        c=mix(c,vec3(.92,1.,.98),foam*(flow>1.5?1.:.7));
        gl_FragColor=vec4(c, flow>1.5?.9:.8);
        #include <colorspace_fragment>
      }` });
}
export function createWater(scene){
  // river ribbon
  const v=[],uv=[],idx=[], N=160;
  for(let i=0;i<=N;i++){ const z=-70+170*i/N, x=riverX(z); v.push(x-5.6,0,z, x+5.6,0,z); uv.push(0,i/N,1,i/N);
    if(i<N){ const k=i*2; idx.push(k,k+2,k+1, k+1,k+2,k+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  scene.add(new THREE.Mesh(g,waterMaterial(.8)));
  const pond=new THREE.Mesh(new THREE.CircleGeometry(POND.r+.6,48).rotateX(-Math.PI/2), waterMaterial(.08));
  pond.position.set(POND.x,.01,POND.z); scene.add(pond);

  // waterfalls at the head of the river
  const fall=waterMaterial(2), rock=toon('#4f6f70'), moss=toon('#6a9c3e');
  const x=riverX(-68);
  [[-4,14,-72],[2.5,10,-69],[7,6,-66]].forEach(([dx,h,z])=>{ const f=new THREE.Mesh(new THREE.PlaneGeometry(4.5,h,1,8),fall); f.position.set(x+dx,h/2-.4,z); scene.add(f); });
  const boulder=new THREE.IcosahedronGeometry(1,3);
  for(let i=0;i<46;i++){ const side=i%2?1:-1, r=1.5+Math.random()*3, m=new THREE.Mesh(boulder,i%3?rock:moss);
    m.position.set(x+side*(8+Math.random()*9), Math.random()*7, -72+Math.random()*9); m.scale.set(r,r*.8,r); m.rotation.set(i,i*2,i*3); scene.add(m); }
  const back=new THREE.Mesh(new THREE.BoxGeometry(30,15,3),rock); back.position.set(x,6,-74.5); scene.add(back);

  // stone arch bridges with a plank deck and wooden rails (swimmers pass underneath)
  const brick=canvasTex(256,256,g=>{ g.fillStyle='#8c9088'; g.fillRect(0,0,256,256);
    for(let r=0;r<8;r++) for(let c=0;c<5;c++){ const x=c*52+(r%2)*26-10, y=r*32; g.fillStyle=['#9a9c92','#7d8279','#a8a79a','#6f776f'][(r*3+c)%4]; g.fillRect(x+2,y+2,48,28);
      g.fillStyle='#5c6a4a'; if((r+c)%5===0) g.fillRect(x+2,y+2,48,7); } });
  const stone=toon('#ffffff',{map:brick}), plank=toon('#c48a46'), rail=toon('#8a4a28'), mossy=toon('#6aa04a');
  const box=(w,h,d,m,px,py,pz,rz=0)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); o.position.set(px,py,pz); o.rotation.z=rz; o.castShadow=true; scene.add(o); return o; };
  const H=dx=>bridgeH(dx), slope=dx=>Math.atan(-Math.sin(dx/8*Math.PI/2)*1.7*Math.PI/16);
  for(const z of BRIDGES){ const cx=riverX(z);
    for(let dx=-7.8;dx<8;dx+=.5){ const y=H(dx), r=slope(dx);
      box(.56,.75,4.3,stone,cx+dx,y-.45,z,r);                          // arch body
      box(.56,.12,3.8,plank,cx+dx,y+.02,z,r);                          // plank deck
      for(const s of [-1.9,1.9]) box(.56,.16,.16,rail,cx+dx,y+.85,z+s,r); }
    for(let dx=-7.5;dx<=7.5;dx+=2.5) for(const s of [-1.9,1.9]) box(.14,.9,.14,rail,cx+dx,H(dx)+.45,z+s);
    for(const e of [-1,1]) for(const s of [-1,1]){ box(1.6,1.6,.9,stone,cx+e*6.9,.8,z+s*1.95); }   // abutments
    for(let i=0;i<7;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),mossy); m.scale.set(1.4,.5,1); const dx=-7+i*2.3; m.position.set(cx+dx,H(dx)-.05,z+(i%2?2.15:-2.15)); scene.add(m); }
    for(const dx of [-9.2,9.2]) for(const d of [-2.9,2.9]) lantern(scene,cx+dx,z+d);
  }
}
