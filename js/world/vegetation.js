// Scenery based on the reference paintings:
// flower meadow, golden misty woods, bamboo grove, giant leaves and mushrooms, mossy waters.
import * as THREE from 'three';
import {prop} from '../core/assets.js';
import {landHeight, pathDistance, isWater, riverX, POND, PLACES, LIMIT, solids} from './terrain.js';
import {toon, leafTex, strokeTex, canvasTex, sway, instanced, rnd, windTime} from './painterly.js';
export {windTime};

const C=c=>new THREE.Color(c), pick=a=>a[(rnd()*a.length)|0];
const clear=(x,z,r)=>Math.hypot(x-52,z-4)>(r<=6?8:16) && Object.values(PLACES).every(p=>Math.hypot(x-p.x,z-p.z)>r) && Math.abs(x-riverX(z))>7 && Math.hypot(x-POND.x,z-POND.z)>POND.r+2 && pathDistance(x,z)>2.6;
const bamboo=(x,z)=>x>riverX(z)+7;          // the whole eastern bank is a bamboo grove
function spots(n, clearance, sMin, sMax, spread=LIMIT+10, where=()=>true){
  const out=[]; let tries=0;
  while(out.length<n && tries++<n*60){ const x=(rnd()*2-1)*spread, z=(rnd()*2-1)*spread;
    if(Math.hypot(x,z)>spread || !where(x,z) || !clear(x,z,clearance)) continue;
    out.push({x,z,y:landHeight(x,z)-.05,r:rnd()*6.28,s:sMin+rnd()*(sMax-sMin)}); }
  return out;
}
export function cards(spread, n, size){        // several crossed planes = one soft leafy clump
  const pos=[],uv=[],nor=[],idx=[]; const q=new THREE.Quaternion(), v=new THREE.Vector3();
  for(let i=0;i<n;i++){ q.setFromEuler(new THREE.Euler((rnd()-.5)*1.2, i/n*6.283, (rnd()-.5)*.6));
    const o=[(rnd()-.5)*spread,(rnd()-.5)*spread*.6,(rnd()-.5)*spread], k=pos.length/3;
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{ v.set(a*size,b*size,0).applyQuaternion(q); pos.push(v.x+o[0],v.y+o[1],v.z+o[2]); uv.push((a+1)/2,(b+1)/2); nor.push(0,1,0); });
    idx.push(k,k+1,k+2,k,k+2,k+3); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setIndex(idx); return g;
}

export function createVegetation(scene, low){
  const k=low?.5:1;
  // tall warm-barked trees with layered canopies
  const bark=toon('#ffffff',{map:strokeTex('#7d5a46',['#4f3a3a','#a57b52','#c99a62','#5c4a52'])});
  const trunk=new THREE.CylinderGeometry(.32,.75,16,9,6,true).translate(0,8,0);
  const tp=trunk.attributes.position; for(let i=0;i<tp.count;i++){ const y=tp.getY(i), flare=1+Math.max(0,1.6-y)*.5; tp.setXYZ(i,tp.getX(i)*flare+Math.sin(y*.35)*.25, y, tp.getZ(i)*flare); }
  trunk.computeVertexNormals();
  const trees=spots(Math.round(120*k)+50, 12, .7, 1.45, LIMIT+10, (x,z)=>!bamboo(x,z) && !(x>-6&&x<26&&z>10&&z<44));
  instanced(scene, trunk, bark, trees);
  trees.forEach(t=>solids.push({x:t.x,z:t.z,r:1.5*t.s}));
  const leafMat=sway(toon('#ffffff',{map:leafTex(),alphaTest:.5,side:THREE.DoubleSide,emissive:'#1c3a24'}),.12);
  const greens=['#2f6f55','#3f8a5a','#5f9c4c','#86ad48','#2a5c58'].map(C);
  const crown=[];
  for(const t of trees) for(let i=0;i<(low?4:6);i++){ const a=rnd()*6.283, d=rnd()*3.6*t.s;
    crown.push({x:t.x+Math.cos(a)*d, z:t.z+Math.sin(a)*d, y:t.y+(8+rnd()*8)*t.s, r:rnd()*6, s:t.s*(.8+rnd()*.7), c:pick(greens)}); }
  for(const t of trees) crown.push({x:t.x,z:t.z,y:t.y+15.5*t.s,r:rnd()*6,s:t.s*1.1,c:pick(greens)});
  instanced(scene, cards(2.4,5,1.9), leafMat, crown);

  // bushes and ferns
  const bushes=spots(Math.round(380*k), 9, .35, 1, 72); bushes.forEach(b=>{ b.y+=b.s*.6; b.c=pick(greens); });
  instanced(scene, cards(1.2,6,1), leafMat, bushes);

  // bamboo grove
  const stalkTex=canvasTex(64,512,g=>{ g.fillStyle='#4f8a57'; g.fillRect(0,0,64,512); g.fillStyle='#8fbd6a'; g.fillRect(10,0,14,512);
    for(let y=20;y<512;y+=64){ g.fillStyle='#24493f'; g.fillRect(0,y,64,6); g.fillStyle='#cfe08a'; g.fillRect(0,y+6,64,3); } });
  const stalks=[];
  for(const c of spots(Math.round(100*k)+40, 13, 1, 1, LIMIT+10, bamboo)){
    for(let i=0;i<4;i++){ const x=c.x+(rnd()-.5)*2.6, z=c.z+(rnd()-.5)*2.6; if(!clear(x,z,12)) continue;
      stalks.push({x,z,y:landHeight(x,z)-.1,r:rnd()*6,rz:(rnd()-.5)*.14,rx:(rnd()-.5)*.14,sx:.7+rnd()*.7,sy:.7+rnd()*.7,sz:.7+rnd()*.7}); }
    solids.push({x:c.x,z:c.z,r:.7}); }
  instanced(scene, new THREE.CylinderGeometry(.12,.16,14,7,1,true).translate(0,7,0), toon('#ffffff',{map:stalkTex}), stalks);
  const sprigs=[]; for(const s of stalks) for(let i=0;i<2;i++) sprigs.push({x:s.x+(rnd()-.5)*1.6,z:s.z+(rnd()-.5)*1.6,y:s.y+(6+rnd()*7)*s.sy,r:rnd()*6,s:.6+rnd()*.6,c:pick([C('#7fbd5c'),C('#b5d263'),C('#3f8a62')])});
  instanced(scene, cards(.8,4,1.1), sway(toon('#ffffff',{map:leafTex(true),alphaTest:.5,side:THREE.DoubleSide,emissive:'#254a26'}),.18), sprigs);

  // grass: curved, soft blades that sway
  const v=[],n=[],idx=[];
  for(let b=0;b<6;b++){ const ox=(rnd()-.5)*.5, oz=(rnd()-.5)*.5, a=rnd()*6.28, h=.3+rnd()*.35, lean=.16, k0=v.length/3, cs=Math.cos(a)*.035, sn=Math.sin(a)*.035, lx=-Math.sin(a)*lean, lz=Math.cos(a)*lean;
    v.push(ox-cs,0,oz-sn, ox+cs,0,oz+sn, ox+lx*.35+cs*.6,h*.65,oz+lz*.35+sn*.6, ox+lx*.35-cs*.6,h*.65,oz+lz*.35-sn*.6, ox+lx,h,oz+lz);
    for(let i=0;i<5;i++) n.push(0,1,0); idx.push(k0,k0+1,k0+2,k0,k0+2,k0+3,k0+3,k0+2,k0+4); }
  const blade=new THREE.BufferGeometry(); blade.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); blade.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); blade.setIndex(idx);
  const grass=spots(Math.round(9000*k), 3, .7, 1.5, 68);
  grass.forEach(t=>{ const y=Math.sin(t.x*.13)*Math.cos(t.z*.11); t.c=C(y>.25?pick(['#d9e052','#f0e66a','#b7d84c']):pick(['#6fae45','#4f9450','#8fc04a'])); });
  instanced(scene, blade, sway(toon('#ffffff',{side:THREE.DoubleSide}),.07), grass);

  // meadow flowers: magenta, purple, orange and white daisies
  const petals=canvasTex(128,128,g=>{ g.translate(64,64); g.fillStyle='#fff'; for(let i=0;i<9;i++){ g.rotate(6.283/9); g.beginPath(); g.ellipse(0,-34,13,28,0,0,6.283); g.fill(); }
    g.fillStyle='#ffc53d'; g.beginPath(); g.arc(0,0,15,0,6.283); g.fill(); });
  const head=new THREE.PlaneGeometry(.3,.3).rotateX(-Math.PI/2+.35).translate(0,.52,0);
  const colors=['#ff3fae','#a455e8','#ff7426','#ffffff','#ff8fc8','#7f8cff'].map(C), flowers=[];
  const clusters=[...spots(Math.round(150*k), 3, 1,1, 62)];
  for(const p of clusters){ const c=pick(colors); for(let i=0;i<5;i++){ const x=p.x+(rnd()-.5)*2.6, z=p.z+(rnd()-.5)*2.6; if(!isWater(x,z)&&pathDistance(x,z)>1.6) flowers.push({x,z,y:landHeight(x,z)-.03,r:rnd()*6,s:.6+rnd()*.8,c}); } }
  // a richer flower bank beside the path where the title screen looks
  for(let i=0;i<34;i++){ const c=pick(colors), cx=8+rnd()*16, cz=12+rnd()*14; for(let k=0;k<6;k++){ const x=cx+(rnd()-.5)*2.4, z=cz+(rnd()-.5)*2.4; if(!isWater(x,z)&&pathDistance(x,z)>1.8&&Math.abs(x-riverX(z))>7) flowers.push({x,z,y:landHeight(x,z)-.03,r:rnd()*6,s:.6+rnd()*.8,c}); } }
  instanced(scene, head, sway(new THREE.MeshBasicMaterial({map:petals,alphaTest:.5,side:THREE.DoubleSide}),.06), flowers);

  // giant leaves and tall orange mushrooms
  const big=canvasTex(256,256,g=>{ g.fillStyle='#fff'; g.beginPath(); g.ellipse(128,128,122,104,0,.22,6.06); g.lineTo(128,128); g.fill();
    g.strokeStyle='#c4d4a0'; g.lineWidth=5; for(let i=0;i<11;i++){ g.beginPath(); g.moveTo(128,128); g.quadraticCurveTo(128+Math.cos(i*.57+.3)*60,128+Math.sin(i*.57+.3)*40,128+Math.cos(i*.57+.6)*112,128+Math.sin(i*.57+.6)*96); g.stroke(); } });
  const disc=new THREE.PlaneGeometry(2.6,2.6,6,6).rotateX(-Math.PI/2); const dp=disc.attributes.position; for(let i=0;i<dp.count;i++) dp.setY(i,(dp.getX(i)**2+dp.getZ(i)**2)*.16); disc.computeVertexNormals();
  const leaves=spots(Math.round(90*k)+20, 8, .5, 1.1, 66, (x,z)=>x<0); const stems=[];
  leaves.forEach(l=>{ const h=.8+rnd()*2.4; stems.push({...l,s:1,sy:h}); l.y+=h; l.rx=(rnd()-.5)*.7; l.rz=(rnd()-.5)*.7; l.c=C(pick(['#5fbf4a','#c9dc3c','#2f9a5c'])); });
  instanced(scene, disc, sway(toon('#ffffff',{map:big,alphaTest:.5,side:THREE.DoubleSide,emissive:'#1d3b14'}),.07), leaves);
  instanced(scene, new THREE.CylinderGeometry(.04,.07,1,6).translate(0,.5,0), toon('#4f8a3a'), stems);
  const shrooms=spots(Math.round(160*k), 6, .4, 1.3, 55);
  instanced(scene, new THREE.CylinderGeometry(.05,.08,.9,7).translate(0,.45,0), toon('#f2e3bd'), shrooms);
  instanced(scene, new THREE.SphereGeometry(.34,14,8,0,6.283,0,1.45).scale(1,.75,1).translate(0,.82,0), toon('#ff9a2e',{emissive:'#5a2400',side:THREE.DoubleSide}), shrooms);

  // rounded mossy rocks along the water
  const rockGeo=new THREE.IcosahedronGeometry(1,3); const rp=rockGeo.attributes.position, col=[];
  for(let i=0;i<rp.count;i++){ const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i), d=1+.18*Math.sin(x*4+y*3)*Math.cos(z*5); rp.setXYZ(i,x*d,y*d*.7,z*d);
    const c=C(y>.35?'#7fae3f':y>0?'#6f8a7a':'#425c66'); col.push(c.r,c.g,c.b); }
  rockGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); rockGeo.computeVertexNormals();
  const rocks=[];
  for(let z=-62;z<76;z+=low?3.4:2.2) for(const side of [-1,1]){ const x=riverX(z)+side*(5.4+rnd()*1.2);
    if(rnd()<.65 && pathDistance(x,z)>3) rocks.push({x,z,y:landHeight(x,z),r:rnd()*6,s:.35+rnd()*.9}); }
  for(let i=0;i<22;i++){ const a=i/22*6.283, r=POND.r+.6+rnd(); rocks.push({x:POND.x+Math.cos(a)*r,z:POND.z+Math.sin(a)*r,y:.1,r:a,s:.4+rnd()*.6}); }
  instanced(scene, rockGeo, toon('#ffffff',{vertexColors:true}), rocks);

  // lotus pond
  const place=(part,h,count,rMin,rMax,y)=>{ const t=prop('pond',h,part); for(let i=0;i<count;i++){ const a=rnd()*6.283, r=rMin+rnd()*(rMax-rMin), x=POND.x+Math.cos(a)*r, z=POND.z+Math.sin(a)*r, o=t.clone();
    o.position.set(x, y??landHeight(x,z), z); o.rotation.y=rnd()*6; scene.add(o); } };
  place('lotus_01_Plants_0',.9,9,1,7,0); place('lotus_02_Plants_0',.83,8,1,7,0); place('leaf_01_Plants_0',.08,10,1,7.5,.03);
  place('reed_01_Plants_0',1.8,10,8.8,10); place('sedge_01_Plants_0',1,12,9,11);
}
