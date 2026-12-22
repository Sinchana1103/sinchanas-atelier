import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const files = { character:'assets/character/character.glb',
  pond:'assets/models/pond.glb', };
export const models = {};

export async function loadAll(onProgress){
  const loader = new GLTFLoader(); let done = 0, names = Object.keys(files);
  await Promise.all(names.map(async n => {
    try { models[n] = await loader.loadAsync(files[n]); }
    catch(e){ console.warn('Could not load', files[n], e); }
    onProgress(++done / names.length);
  }));
}

// Returns a copy of a model (or one part of it) resized to the given height, standing on y=0.
export function prop(name, height, part){
  const src = models[name]; if(!src) return new THREE.Group();
  src.scene.updateMatrixWorld(true);
  let obj = part ? src.scene.getObjectByName(part) : src.scene;
  if(!obj) return new THREE.Group();
  const copy = obj.clone(true);
  if(part) obj.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale);
  const inner = new THREE.Group(); inner.add(copy); inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const s = height / (size.y || 1);
  copy.position.set(copy.position.x - mid.x, copy.position.y - box.min.y, copy.position.z - mid.z);
  inner.scale.setScalar(s);
  const g = new THREE.Group(); g.add(inner);
  g.traverse(o => { if(o.isMesh){ for(const m of [].concat(o.material)){ m.side = THREE.DoubleSide; if(m.transparent){ m.transparent=false; m.alphaTest=.45; } if('metalness' in m) m.metalness=0; } }});
  return g;
}
