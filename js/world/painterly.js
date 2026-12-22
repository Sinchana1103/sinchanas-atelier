// Hand-painted look: brush-stroke textures and soft cel shading, all made in code.
import * as THREE from 'three';
export const windTime={value:0};
let seed=11; export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

const ramp=new THREE.DataTexture(new Uint8Array([120,120,165,215,255,255]),6,1,THREE.RedFormat);
ramp.minFilter=ramp.magFilter=THREE.LinearFilter; ramp.needsUpdate=true;
export const toon=(color,extra={})=>new THREE.MeshToonMaterial({color,gradientMap:ramp,...extra});

export function canvasTex(w,h,draw){
  const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t;
}
// a clump of painted leaves
export const leafTex = (long=false) => canvasTex(256,256,g=>{
  for(let i=0;i<(long?70:150);i++){ const a=rnd()*6.283, r=Math.sqrt(rnd())*96, x=128+Math.cos(a)*r, y=128+Math.sin(a)*r*.8, v=Math.round(150+105*(1-y/256)*(.6+rnd()*.4));
    g.fillStyle=`rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x,y,long?30:17,long?5:8,long?(rnd()-.3)*1.6:rnd()*3.14,0,6.283); g.fill(); }
});
export const strokeTex = (base, strokes, len=40) => { const t=canvasTex(256,256,g=>{
  g.fillStyle=base; g.fillRect(0,0,256,256);
  for(let i=0;i<260;i++){ g.strokeStyle=strokes[i%strokes.length]; g.lineWidth=3+rnd()*7; g.lineCap='round'; g.globalAlpha=.55;
    const x=rnd()*256, y=rnd()*256; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(rnd()-.5)*8,y+len*(.5+rnd())); g.stroke(); }
}); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };

// gentle breeze for leaves, grass and flowers
export function sway(mat, amount){
  mat.onBeforeCompile=s=>{ s.uniforms.windT=windTime;
    s.vertexShader='uniform float windT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph=instanceMatrix[3][0]*.35+instanceMatrix[3][2]*.45;
      #else
        float ph=0.;
      #endif
      transformed.x+=sin(windT*1.5+ph+position.y)*${amount.toFixed(3)};
      transformed.z+=cos(windT*1.1+ph)*${(amount*.6).toFixed(3)};`); };
  mat.customProgramCacheKey=()=>'sway'+amount;
  return mat;
}
const dummy=new THREE.Object3D();
export function instanced(scene, geo, mat, list){
  const m=new THREE.InstancedMesh(geo,mat,list.length);
  list.forEach((t,i)=>{ dummy.position.set(t.x,t.y,t.z); dummy.rotation.set(t.rx||0,t.r||0,t.rz||0);
    dummy.scale.set(t.sx??t.s??1, t.sy??t.s??1, t.sz??t.s??1); dummy.updateMatrix(); m.setMatrixAt(i,dummy.matrix); if(t.c) m.setColorAt(i,t.c); });
  m.computeBoundingSphere(); scene.add(m); return m;
}
