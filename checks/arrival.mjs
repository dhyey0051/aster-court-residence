import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {buildInterior} from '../src/interior.js';
import {buildStructure} from '../src/structure.js';
import {buildFacade} from '../src/facade.js';
import {buildNeighborhood} from '../src/neighborhood.js';
import {buildGrounds} from '../src/grounds.js';
import {introPath,approachPath,thresholdPath,roofPath,lobbyPath,lobbyThreshold,EXTERIOR_POSITION,TOUR,levelY,roomShot,EYE,makeRoute,walkingDuration,walkingSample} from '../src/walkthrough.js';
const scene=new T.Group();
scene.add(buildStructure(T),buildFacade(T),buildInterior(T),buildGrounds(T),buildNeighborhood(T));
scene.updateMatrixWorld(true);
const obstacles=[],mtx=new T.Matrix4();
scene.traverse(o=>{
 if(!o.isMesh||o.material.transparent)return;
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
  const mat=o.matrixWorld.clone();
  if(o.isInstancedMesh){o.getMatrixAt(i,mtx);mat.multiply(mtx);}
  const bbox=o.geometry.boundingBox.clone().applyMatrix4(mat);
  if(bbox.max.y>.2&&bbox.min.y>-22)obstacles.push({bbox,name:o.name});
 }
});
const hits=[];
function pathTest(path,kind){
 const pos=new T.Vector3(),dist=path.getLength(),step=Math.min(.006,.06/dist);
 for(let t=0;t<=1;t+=step){
  path.getPointAt(t,pos);
  const hit=obstacles.find(x=>{const b=x.bbox,e=.09;return pos.x>b.min.x-e&&pos.x<b.max.x+e&&pos.y>b.min.y-e&&pos.y<b.max.y+e&&pos.z>b.min.z-e&&pos.z<b.max.z+e});
  if(hit){hits.push([kind,pos.toArray().map(x=>x.toFixed(2)),hit.name]);return;}
 }
}
pathTest(introPath(T),'film');
pathTest(roofPath(T),'sky garden');
pathTest(lobbyPath(T),'lobby approach');
pathTest(lobbyThreshold(T),'lobby threshold');
for(const f of [1,2,3]){
 const inPath=thresholdPath(T,f);
 pathTest(approachPath(T,EXTERIOR_POSITION,f),'approach '+f);
 pathTest(inPath,'threshold '+f);
 assert.ok(Math.abs(inPath.getPointAt(1).y-levelY(f)-EYE)<1e-7);
 assert.ok(inPath.getPointAt(.62).z<6.46);
}
console.log('Cinematic timing (ms):',TOUR);
const bs=roomShot('balcony',2),br=roomShot('bedroom',2);
const s={position:bs.position,yaw:0,pitch:0,fov:62},e={position:br.position,yaw:-Math.PI,pitch:0,fov:62};
const walk=makeRoute('balcony','bedroom',true), time=walkingDuration(walk,s,e);
assert.ok(walk.distance>6);assert.ok(time>3800);
assert.deepEqual(walkingSample(walk,s,e,0).position,bs.position);
assert.deepEqual(walkingSample(walk,s,e,1).position,br.position);
console.log('Balcony to bedroom: '+walk.distance.toFixed(2)+' m · '+Math.round(time)+' ms; '+obstacles.length+' model bounds checked.');
console.log(hits);
assert.equal(hits.length,0,'opening film and floor visits cannot clip through scene bounds');
