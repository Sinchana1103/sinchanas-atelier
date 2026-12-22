import {add,box,mat,label} from './common.js';
import {PLACES} from '../world/terrain.js';
import {showResume} from '../core/ui.js';
export function createMemory({scene,spots}){
  const {x,z}=PLACES.memory, wood=mat('#7b5030'), colors=['#8c3b4a','#2f6b62','#b58a35','#4b4f8c','#56803d'].map(c=>mat(c));
  for(const sx of [-5,0,5]){ add(scene,box(4,4,.4),wood,x+sx,2,z-6,1.6);
    for(let row=0;row<3;row++){ add(scene,box(4,.12,.9),wood,x+sx,.6+row*1.2,z-5.6);
      for(let i=0;i<11;i++) add(scene,box(.24,.7+(i%3)*.1,.5),colors[(i+row)%5],x+sx-1.7+i*.33,1.05+row*1.2,z-5.6); } }
  add(scene,box(2.6,1.1,1.4),wood,x,.55,z,1.3);
  const page=mat('#f8efd6',{emissive:'#4a3a10'});
  add(scene,box(.9,.1,1),page,x-.47,1.2,z).rotation.z=.12; add(scene,box(.9,.1,1),page,x+.47,1.2,z).rotation.z=-.12;
  label(scene,'The Memory Hall',x,5.2,z-5);
  spots.push({x,z,r:2.8,label:'READ THE BOOK',action:showResume});
}
