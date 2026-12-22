import * as THREE from 'three';
import {riverX, landHeight} from './terrain.js';
import {input} from '../core/input.js';
import {buildBoat} from './boatmodel.js';
import {toon} from './painterly.js';
const DOCKS=[{z:34},{z:-52}];

export function createBoat(scene, player, spots){
  const boat=buildBoat(); scene.add(boat);
  const wood=toon('#9a6a3c');
  for(const d of DOCKS){ const m=new THREE.Mesh(new THREE.BoxGeometry(4,.12,3),wood); m.position.set(riverX(d.z)-5.2,landHeight(riverX(d.z)-5.2,d.z)+.05,d.z); scene.add(m); }

  let z=DOCKS[0].z, target=null, aboard=false, off=-1.8, face=0, dir=1;
  const spot={ x:0, z:0, r:5, label:'BOARD BOAT', action(){ aboard=true; target=z>0?DOCKS[1].z:DOCKS[0].z; dir=Math.sign(target-z); } };
  spots.push(spot);
  return {
    get riding(){ return aboard; },
    leave(){ aboard=false; target=null; z=DOCKS[0].z; off=-1.8; },
    update(dt,t){
      if(target!==null){ z+=Math.sign(target-z)*Math.min(Math.abs(target-z),7*dt); }
      const moving=aboard&&target!==z;
      off+=((moving?0:-1.8)-off)*(1-Math.exp(-3*dt));
      const x=riverX(z)+off, ahead=riverX(z+1)-riverX(z-1);
      const want=Math.atan2(ahead,2)+(dir<0?Math.PI:0); let d=want-face; d=Math.atan2(Math.sin(d),Math.cos(d)); face+=d*(1-Math.exp(-3*dt));
      boat.position.set(x,.5+Math.sin(t*1.7)*.05,z); boat.rotation.set(Math.sin(t*1.1)*.015,face,Math.sin(t*1.3)*.03);
      spot.x=x; spot.z=z; spot.r=aboard?0:10;
      if(aboard){ player.group.position.set(x,boat.position.y-.34,z); player.y=player.group.position.y; player.group.rotation.y=face;
        player.play('idle'); player.mixer.update(dt);
        if(input.act && z===target){ input.act=false; aboard=false; player.teleport(riverX(z)-8.5,z,-Math.PI/2); } }
      input.jump = aboard?false:input.jump;
    },
    get arrived(){ return aboard && z===target; }
  };
}
