import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {buildInterior} from '../src/interior.js';
import {buildStructure} from '../src/structure.js';
import {buildFacade} from '../src/facade.js';
import {EYE,makeRoute,pointAt,roomIds,roomShot,levelY} from '../src/walkthrough.js';
const root = new T.Group(), structure=buildStructure(T), facade=buildFacade(T), interior=buildInterior(T);
root.add(structure,facade,interior);
root.updateMatrixWorld(true);
const ray=new T.Raycaster(), temp=new T.Matrix4(), obj=new T.Matrix4();
const matsByLevel={};
for(const level of [1,2,3]){
 const obstacles=[];
 for(const g of [structure,facade,interior])for(const floor of g.children.filter(f=>f.userData.level===level))floor.traverse(o=>{
  if(!o.isMesh)return; if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   if(o.isInstancedMesh){o.getMatrixAt(i,obj);temp.multiplyMatrices(o.matrixWorld,obj);}else temp.copy(o.matrixWorld);
   const b=o.geometry.boundingBox.clone().applyMatrix4(temp);if(b.min.y<levelY(level)+EYE+.12&&b.max.y>levelY(level)+EYE-.12)obstacles.push({bbox:b,name:o.name});
  }
 });
 matsByLevel[level]=obstacles;
}
const failures=[];
for(const level of [1,2,3]){
 for(const from of roomIds)for(const to of roomIds){
  if(from===to)continue;
  assert.equal(roomShot(to,level).position[1],levelY(level)+EYE);
  const route=makeRoute(from,to,!!facade.userData.balconyDoor);
  if(!route){assert.ok((from==='balcony'||to==='balcony')&&!facade.userData.balconyDoor);continue;}
  assert.deepEqual(pointAt(route,0),[roomShot(from,level).position[0],roomShot(from,level).position[2]]);
  assert.deepEqual(pointAt(route,route.distance),[roomShot(to,level).position[0],roomShot(to,level).position[2]]);
  for(let d=0;d<=route.distance+.07;d+=.07){
   const [x,z]=pointAt(route,d),m=.095;
   const hit=matsByLevel[level].find(({bbox:b})=>x>b.min.x-m&&x<b.max.x+m&&z>b.min.z-m&&z<b.max.z+m);
   if(hit){failures.push({level,from,to,at:[+x.toFixed(2),+z.toFixed(2)],hit:hit.name});break;}
  }
 }
}
console.log(JSON.stringify(failures.slice(0,32),null,2));
assert.equal(failures.length,0,'room paths must not clip through any solid geometry at eye level');
console.log('All adjacent and cross-room routes clear on three furnished floors at 1.56m with 19cm camera clearance.');
