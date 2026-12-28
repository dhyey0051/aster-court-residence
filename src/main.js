import * as THREE from 'three';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {buildStructure} from './structure.js';
import {buildFacade} from './facade.js';
import {buildInterior} from './interior.js';
import {buildNeighborhood} from './neighborhood.js';
import {softwareViewport} from './software.js';
import {EYE,levelY,roomItems,roomShot,roomIds,makeRoute,retargetWalk,TOUR,posesForTour,walkingDuration,walkingSample,smooth,EXTERIOR_POSITION,EXTERIOR_FOCUS,introPath,approachPath,thresholdPath,roofShot,roofPath,lobbyPath,lobbyThreshold,lobbyShot} from './walkthrough.js';
const $=id=>document.getElementById(id), host=$('stage');
let planEngine,groundsBuilder,atmosphereBuilder;
const featureModules=Promise.all([
 import('./floorplan.js').then(m=>planEngine=m).catch(e=>console.warn('Floor-plan module unavailable',e)),
 import('./grounds.js').then(m=>groundsBuilder=m.buildGrounds).catch(e=>console.warn('Grounds module unavailable',e)),
 import('./atmosphere.js').then(m=>atmosphereBuilder=m.createAtmosphere).catch(e=>console.warn('Atmosphere module unavailable',e)),
]);
const systemMotion=matchMedia('(prefers-reduced-motion:reduce)');
const motionKey='aster-court.camera-motion';
let motionChoice='system';
try{
 const saved=localStorage.getItem(motionKey);
 if(saved==='full'||saved==='reduced')motionChoice=saved;
}catch{}
const readReduced=()=>motionChoice==='reduced'||(motionChoice==='system'&&systemMotion.matches);
let reduced=readReduced();
const icons={exterior:'<path d="m2 9 8-5 8 5v8H2Z"/><path d="M5 10v4h3v-4m4 7v-6h3v6"/>',top:'<path d="m3 5 7-3 7 3-7 3Zm0 4 7 3 7-3M3 13l7 3 7-3"/>',cut:'<path d="m2 9 8-4 8 4-8 4Zm2 4 6 3 6-3m-6 0v3"/>',plan:'<path d="M2 3h16v14H2Zm7 0v6H2m7 0h3m0 8v-6h6"/>',balcony:'<path d="M2 16h16M3 11h14m-13 0v5m4-5v5m4-5v5m4-5v5M5 8l5-3 5 3"/>',roof:'<path d="M3 16h14m-7 0V9m0 3C4 12 4 8 4 7c4 0 6 2 6 5Zm0-3c0-4 3-6 6-6 0 4-2 6-6 6Z"/>'};
const modes=[['exterior','Exterior','Architectural perspective','Street elevation'],['top','Upper view','Orthographic projection','Roof from above'],['cut','Cutaway','Three-dimensional section','The apartment in section'],['plan','Floor plan','Schematic drawing','Room layout'],['balcony','Balcony','Resident’s perspective','The neighborhood beyond'],['roof','Roof garden','Landscape study','The terrace garden']];
const floors=[[-2,'B2'],[-1,'B1'],[0,'G'],[1,'L1'],[2,'L2'],[3,'L3'],[4,'R']];
const roomNames=Object.fromEntries(roomItems.map(([id,name])=>[id,name]));
const climates=[['Dawn',7],['Day',13],['Sunset',18.5],['Night',22]];
let mode='exterior',level=2,chosen=true,room='living',time=13,playing=false,dirty=true,manualLook=false,lookDrag=null,yaw=0,pitch=0,controls,cam,renderer,software=false,w=1,h=1,lastRendered=0,scene,structure,facade,interior,context,grounds,atmosphere,sun,hemi,ambient,resizeScale=1,timeCycleStart=0,walk=null,heldWalk=null,movie=null,selectionMotion=null,bandRoot,fade=null,lastTick,weatherClock=0,orthoSpan=28;
const pc=new THREE.PerspectiveCamera(41,1,.095,360),oc=new THREE.OrthographicCamera(-20,20,20,-20,.085,280);
const target=new THREE.Vector3(),travelEye=new THREE.Vector3(),travelLook=new THREE.Vector3();
const studioMode=()=>['top','cut','plan'].includes(mode), isInApartment=()=>['room','balcony'].includes(mode), isInside=()=>isInApartment()||mode==='lobby'||mode==='roof';
const accurateLens=fov=>w/h<.8?Math.max(fov,78):fov;
const vec=a=>new THREE.Vector3(...a), mix=THREE.MathUtils.lerp;
const exteriorPosition=EXTERIOR_POSITION, exteriorFocus=EXTERIOR_FOCUS;
const standardLens=()=>Math.min(72,Math.max(38,38*Math.min(1.7,h/w*1.30)));
const namedCycle=hr=>hr<5||hr>=20?'night':hr<9?'dawn':hr<16.5?'day':'sunset';
function viewPose(shot){
 const d=vec(shot.target).sub(vec(shot.position)).normalize();
 return {position:shot.position,yaw:Math.atan2(d.x,d.z),pitch:Math.asin(d.y),fov:shot.fov};
}
function snapshot(){
 const d=cam.getWorldDirection(new THREE.Vector3());
 return {position:cam.position.toArray(),yaw:Math.atan2(d.x,d.z),pitch:Math.asin(d.y),fov:cam.fov||standardLens()};
}
function applyPose(p){cam.position.fromArray(p.position);yaw=p.yaw;pitch=p.pitch;cam.fov=p.fov;cam.updateProjectionMatrix();look();}
const cutEdits=[];let lastCut=false;
const views=$('views');modes.forEach(([id,name])=>{const b=document.createElement('button');b.className='view-btn';b.dataset.mode=id;b.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true">'+icons[id]+'</svg><span>'+name+'</span>';b.onclick=()=>changeMode(id);views.append(b);});
function button(text,fn,target,attrs={}){const b=document.createElement('button');b.textContent=text;Object.assign(b.dataset,attrs);b.onclick=fn;target.append(b);return b;}
floors.forEach(([l,s])=>{const b=button(s,()=>selectFloor(l),$('levels'),{level:String(l)});b.title=levelLabel(l);b.setAttribute('aria-label',levelLabel(l));});
for(const [id,name,desc] of roomItems){
 const b=button('',()=>enterRoom(id),$('rooms'),{room:id});
 const label=document.createElement('strong'),note=document.createElement('em');
 label.textContent=name;note.textContent=desc;b.append(label,note);b.setAttribute('aria-label',name);
}
climates.forEach(([s,t])=>button(s,()=>{playing=false;setTime(t);updateCycle();},$('lightPresets'),{hour:String(t)}));
function levelLabel(l){return l<0?'Basement '+(-l):l===0?'Ground floor':l===4?'Roof garden':'Residence '+String(l).padStart(2,'0');}
function daylight(hr){return THREE.MathUtils.smoothstep(Math.sin((hr-6)*Math.PI/12),-.20,.45);}
function setTime(hr){time=(hr+24)%24;document.body.dataset.cycle=namedCycle(time);const band=time<5||time>=20?'Night':time<9?'Dawn':time<16.5?'Daylight':'Sunset';const n=1-daylight(time),warm=1-THREE.MathUtils.smoothstep(Math.abs(Math.sin((time-6)*Math.PI/12)),.05,.75);
 const bg=new THREE.Color('#c6dade').lerp(new THREE.Color('#e8ba94'),warm*.68).lerp(new THREE.Color('#101d30'),n);if(scene){scene.background=bg;scene.fog.color.copy(bg);scene.userData.night=n;const a=(time-6)/12*Math.PI;sun.position.set(-32*Math.cos(a)+8,12+Math.max(.02,Math.sin(a))*42,20+22*Math.cos(a));sun.color.set('#fff2cf').lerp(new THREE.Color('#ffb476'),warm*.65);sun.intensity=(2.35-.55*warm)*(1-n);hemi.color.set('#e2efff').lerp(new THREE.Color('#819bb4'),n);hemi.groundColor.set('#97836e').lerp(new THREE.Color('#544c47'),n);hemi.intensity=1.3-.92*n;ambient.intensity=.54-.2*n;
 [facade,interior,context,grounds].forEach(ob=>ob?.userData.setNight?.(n));}
 if(mode==='cut'&&scene?.background)scene.background.set('#e1ded3');
 atmosphere?.setTime(time,mode==='cut'||mode==='plan');
 $('lightValue').textContent=playing?String(Math.floor(time)).padStart(2,'0')+':'+String(Math.floor((time%1)*60)).padStart(2,'0'):band;
 for(const b of $('lightPresets').children)b.setAttribute('aria-pressed',String(!playing&&Math.abs(+b.dataset.hour-time)<.5));dirty=true;}
function updateCycle(){$('cycleCopy').textContent=playing?'Pause lighting cycle':'Play day–night cycle';$('cycleIcon').textContent=playing?'Ⅱ':'▷';$('cycle').setAttribute('aria-pressed',String(playing));}
$('cycle').onclick=()=>{playing=!playing;timeCycleStart=performance.now();updateCycle();setTime(time);};
function selectFloor(f,forceVisit=false){
 if(!Number.isFinite(+f))return;
 const old=level;f=THREE.MathUtils.clamp(+f,-2,4);
 if(movie)finishMovie();
 level=f;chosen=true;
 if(!renderer){makePlan();updateUI();return;}
 if(studioMode()&&!forceVisit){changeMode(mode==='plan'?'plan':mode==='top'?'top':'cut');return;}
 if(isInside()&&f===old&&!forceVisit){updateUI();return;}
 if(forceVisit||isInside()){visit(f);return;}
 if(mode!=='exterior'){stopMotion();mode='exterior';setVisibility();chooseShot();}
 setVisibility();updateUI();
 if(reduced||cam!==pc){dirty=true;return;}
 if(controls)controls.enabled=false;
 const dest=THREE.MathUtils.clamp(levelY(level)+1.85,-.6,16.0);
 const own=cam.position.clone(),t0=controls.target.clone(),end=vec([0,mix(7.5,dest,.4),0]);
 const next=own.clone();next.y=mix(own.y,THREE.MathUtils.clamp(8.6+dest*.5,8.2,19.5),.58);
 selectionMotion={start:performance.now(),from:t0,to:end,p:own,q:next};dirty=true;
}
function setCutMaterials(cut){
 if(lastCut===cut)return;
 lastCut=cut;
 for(const e of cutEdits){e.mesh.setMatrixAt(e.i,cut?e.cut:e.full);e.mesh.instanceMatrix.needsUpdate=true;e.mesh.userData.geometryRevision=(e.mesh.userData.geometryRevision||0)+1;}
}
function prepareCutMaterials(){
 const mat=new THREE.Matrix4(),pos=new THREE.Vector3(),rot=new THREE.Quaternion(),scale=new THREE.Vector3();
 interior.traverse(mesh=>{
  if(!mesh.isInstancedMesh||!['plaster / box','oak / box','glow / egg','bronze / cyl','walnut / box'].includes(mesh.name))return;
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,mat);mat.decompose(pos,rot,scale);
   const wall=(mesh.name==='plaster / box'||mesh.name==='walnut / box')&&Math.abs(scale.y-2.82)<.005&&Math.abs(pos.y-1.45)<.01&&(Math.abs(scale.x-.115)<.005||Math.abs(scale.z-.115)<.005);
   const header=mesh.name==='plaster / box'&&pos.y>2.4&&Math.abs(scale.y-.55)<.02;
   const frame=mesh.name==='oak / box'&&(Math.abs(scale.y-2.22)<.02||pos.y>2.23&&pos.y<2.36&&Math.abs(scale.y-.07)<.008);
   const pendant=(mesh.name==='glow / egg'&&pos.y>2)||(mesh.name==='bronze / cyl'&&pos.y>2.1&&pos.x<-3.4&&pos.z< -2.8);
   if(!wall&&!header&&!frame&&!pendant)continue;
   const full=mat.clone();
   if(wall||frame&&scale.y>2){scale.y=.72;pos.y=.40;}
   else {scale.setScalar(.0001);pos.y=-2;}
   cutEdits.push({mesh,i,full,cut:new THREE.Matrix4().compose(pos,rot,scale)});
  }
 });
}
function setVisibility(){
 const isolated=mode==='cut', apartment=mode==='room';
 context.visible=!isolated; if(grounds)grounds.visible=context.visible;
 facade.visible=!isolated||level===4||level===0;interior.visible=true;structure.visible=true;
 setCutMaterials(isolated&&level>=1&&level<=3);
 structure.children.forEach(g=>{
  const l=Number(g.userData.level);g.visible=isolated?l===level:l>=0;
  g.traverse(o=>{if(o.userData.cutaway)o.visible=!isolated||level<1&&(o.userData.cutaway==='rear'||o.userData.cutaway==='left');});
 });
 interior.children.forEach(g=>{const l=Number(g.userData.level);g.visible=isolated||apartment?l===level:true;});
 facade.children.forEach(g=>g.visible=!isolated||g.userData.level===level&&(level===4||level===0));
 if(facade.userData.groundLobby&&isolated&&level===0){const g=facade.children.find(p=>p.userData.level===0);g?.children.forEach(x=>x.visible=x===facade.userData.groundLobby);}else{facade.children.find(p=>p.userData.level===0)?.children.forEach(x=>x.visible=true);}
 updateBand();
 setTime(time);
}
function fitOrtho(){
 const a=w/h;oc.top=orthoSpan/2;oc.bottom=-orthoSpan/2;oc.left=-orthoSpan*a/2;oc.right=orthoSpan*a/2;
 oc.updateProjectionMatrix();
}
function setCam(p,t,ortho=false,span=32,fov=44,look=false){
 cam=ortho?oc:pc;cam.up.set(0,1,0);
 if(ortho){orthoSpan=span;oc.zoom=1;if(mode==='top')oc.up.set(0,0,-1);fitOrtho();}
 else{pc.fov=fov;pc.aspect=w/h;pc.updateProjectionMatrix();}
 target.fromArray(t);cam.position.fromArray(p);cam.lookAt(target);cam.updateMatrixWorld();manualLook=look;
 if(controls)controls.dispose();
 controls=new OrbitControls(cam,renderer.domElement);controls.enabled=!look;controls.enableDamping=!reduced&&!software;controls.dampingFactor=.09;
 controls.target.copy(target);if(mode==='top'){controls.mouseButtons.LEFT=THREE.MOUSE.PAN;controls.touches.ONE=THREE.TOUCH.PAN;}
 controls.maxPolarAngle=mode==='cut'?Math.PI*.48:Math.PI*.485;controls.minPolarAngle=mode==='top'?0:.05;
 controls.enableRotate=mode!=='top';controls.minDistance=mode==='cut'?5:8;controls.maxDistance=90;controls.maxZoom=4;controls.minZoom=.55;
 controls.enablePan=!look;controls.enableZoom=!look;controls.zoomSpeed=.8;controls.rotateSpeed=.65;controls.addEventListener('change',()=>dirty=true);
 if(look){cam.lookAt(target);cam.updateMatrixWorld();syncLook();}else controls.update();
 dirty=true;
}
function syncLook(){
 const d=target.clone().sub(cam.position).normalize();yaw=Math.atan2(d.x,d.z);pitch=Math.asin(d.y);
}
function chooseShot(){
 const y=levelY(level),s=resizeScale;
 if(mode==='exterior')setCam(exteriorPosition,exteriorFocus,false,34,standardLens());
 else if(mode==='top')setCam([0,98,0],[0,0,0],true,Math.max(25,26*h/w));
 else if(mode==='cut'){setCam([9,y+15,17],[0,y+.55,.38],true,Math.max(16.8,21.4*h/w));}
 else if(mode==='balcony'||mode==='room'){const pose=roomShot(mode==='balcony'?'balcony':room,level,w/h);setCam(pose.position,pose.target,false,30,pose.fov,true);}
 else if(mode==='roof')setCam(roofShot.position,roofShot.target,false,30,accurateLens(roofShot.fov),true);
 else if(mode==='lobby'){const p=lobbyShot;setCam(p.position,p.target,false,30,accurateLens(p.fov),true);}
}
function updateBand(){
 if(!bandRoot)return;
 bandRoot.visible=mode==='exterior'&&chosen&&!movie;
 bandRoot.children.forEach(g=>g.visible=Number(g.userData.level)===level);
}
function uiText(id,text){if($(id))$(id).textContent=text;}
function updateUI(){
 const idx=modes.findIndex(m=>m[0]===mode),data=modes[idx<0?2:idx],eye=isInside(),study=studioMode();
 document.querySelector('.scene').dataset.mode=mode;
 for(const b of views.children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 $('sceneBadge').textContent=eye?levelLabel(level):mode==='exterior'?'Aster Court / Residential tour':data[1];
 $('captionLabel').textContent=eye?'Illustrative show home':data[2];
 $('sceneTitle').textContent=movie?.kind==='intro'?'Aster Court':mode==='room'?roomNames[room]:mode==='cut'?levelLabel(level)+' in section':mode==='balcony'?levelLabel(level)+' balcony':mode==='roof'?'Sky garden':mode==='lobby'?'Lobby':mode==='exterior'&&chosen?levelLabel(level):data[3];
 $('gesture').textContent=movie?'Cinematic in progress':walk?'Moving between rooms…':eye?'Drag to look around':mode==='top'?'Drag to pan · Scroll to zoom':'Drag to orbit · Scroll to zoom';
 $('viewCount').textContent=eye?'Interior':String(idx+1).padStart(2,'0')+' / 06';
 $('levelContext').textContent=chosen?levelLabel(level):'Start here';
 for(const b of $('levels').children)b.setAttribute('aria-pressed',String(chosen&&+b.dataset.level===level));
 if($('floorSelect'))$('floorSelect').value=String(level);
 if($('floorDown'))$('floorDown').disabled=level<=-2;
 if($('floorUp'))$('floorUp').disabled=level>=4;
 $('roomCard').hidden=!isInApartment()||level<1||level>3;
 for(const b of $('rooms').children)b.setAttribute('aria-pressed',String(eye&&b.dataset.room===(mode==='balcony'?'balcony':room)));
 $('planOverlay').hidden=mode!=='plan';
 document.body.classList.toggle('inside',eye);
 document.body.classList.toggle('study',study);
 document.body.classList.toggle('playing',movie?.kind==='intro');
 document.body.classList.toggle('moving',!!movie&&movie.kind!=='intro');
 document.body.dataset.view=mode;document.body.dataset.sequence=movie?movie.kind:walk?'walk':'idle';
 uiText('enter',movie?'Skip sequence':eye?'←  Back to exterior':level>=1&&level<=3?'Visit residence  ↗':'Explore level  ↗');
 uiText('info',level>0&&level<4?'Two-bedroom residence · Private balcony':level===4?'Planted terrace and rooftop pergolas':level<0?'Below-grade parking and circulation':'Arrival, parking and building entrance');
 uiText('film',movie?.kind==='intro'?'':movie?'Skip sequence':'▷  Film');
 if($('skipMotion'))$('skipMotion').hidden=true;
 document.querySelectorAll('[data-study-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studyMode===mode)));
 if(study)makePlan();updateBand();
}
function stopMotion(){
 if(movie)movie=null;
 selectionMotion=null;walk=null;heldWalk=null;lookDrag=null;renderSize();
 if(fade){fade.cancel();fade=null;}$('fadeCover').style.opacity=0;
}
function setMode(v){
 mode=v;setVisibility();if(v!=='plan')chooseShot();updateUI();dirty=true;
}
function changeMode(v){
 if(!scene||!renderer)return;
 if(v==='balcony'){enterRoom('balcony');return;}
 if(v==='roof'){visit(4);return;}
 if(v==='exterior'&&isInside()){backToExterior();return;}
 stopMotion();if(v==='cut'||v==='plan')chosen=true;setMode(v);
}
function renderSize(){
 if(!renderer)return;
 const s=software&&(movie||walk)?Math.min(.84,700/w,495/h):1;renderer.setSize(w*s,h*s);
}
function movieFlags(label){
 if(!movie)return;
 if(controls)controls.enabled=false;
 updateUI();$('gesture').textContent=label;renderSize();dirty=true;
}
function finishMovie(){
 if(!movie)return;
 const done=movie.done;movie=null;renderSize();$('fadeCover').style.opacity=0;done?.();
}
function runMovie(kind,ms,apply,done,tag){
 stopMotion();
 if(reduced){apply(1,1);done?.();return;}
 movie={kind,start:performance.now(),ms,apply,done};movieFlags(tag);
 apply(0,0);dirty=true;
}
function atPose(position,focus,fov){
 cam.position.copy(position);target.copy(focus);cam.lookAt(target);cam.fov=fov;
 cam.updateProjectionMatrix();dirty=true;
}
function easeMovie(now){
 if(!movie)return;
 const current=movie, t=THREE.MathUtils.clamp((now-current.start)/current.ms,0,1);
 current.apply(smooth(t),t);dirty=true;
 if(t>=1&&movie===current)finishMovie();
}
function playIntro(){
 if(!renderer)return;
 if(movie){finishMovie();return;}
 stopMotion();mode='exterior';setVisibility();
 const focus=vec(exteriorFocus);
 setCam([-31,28,54],[-2,7.8,0],false,34,standardLens(),true);
 const path=introPath(THREE);
 runMovie('intro',TOUR.intro,(t)=>{
  const base=path.getPointAt(t);
  atPose(base,focus.clone().lerp(vec([-1.8,8.4,0]),1-t),mix(36,standardLens(),t));
 },()=>setMode('exterior'),'Arrival · Approaching Aster Court');
}
function visitSpecial(f){
 if(movie)finishMovie();
 const fromOutside=mode==='exterior'&&cam===pc;
 const defaultShot={position:exteriorPosition,target:exteriorFocus,fov:standardLens()};
 const from=fromOutside?snapshot():viewPose(defaultShot);
 // Use current camera when on the intended street side. Otherwise use the
 // author-verified approach corridor rather than diving through a side building.
 const isFront=from.position[2]>17&&Math.abs(from.position[0])<23&&from.position[1]>10;
 const start=f===4&&isFront?from:viewPose(defaultShot);
 const startAt=f===4&&isFront?vec(start.position).add(new THREE.Vector3(Math.sin(start.yaw)*Math.cos(start.pitch),Math.sin(start.pitch),Math.cos(start.yaw)*Math.cos(start.pitch)).multiplyScalar(32)):vec(exteriorFocus);
 const shot=f===4?roofShot:facade.userData.lobbyDoor?lobbyShot:null, end=f===4?'roof':'lobby';
 if(!shot){stopMotion();level=f;setMode('cut');return;}
 stopMotion();level=f;chosen=true;
 if(reduced){setMode(end);return;}
 mode='exterior';setVisibility();setCam(start.position,startAt.toArray(),false,34,start.fov,true);
 if(f===4){
  const path=roofPath(THREE,start.position),roofFocus=vec([.1,15.5,3.45]),roomFocus=vec(shot.target);
  runMovie('roof',TOUR.approach+TOUR.arrival,(t)=>{
   const focus=startAt.clone().lerp(roofFocus,smooth(t,0,.55)).lerp(roomFocus,smooth(t,.70,1));
   atPose(path.getPointAt(t),focus,mix(start.fov,accurateLens(shot.fov),smooth(t,.42,1)));
  },()=>setMode('roof'),'Rising to the sky garden');
 }else{
  const approach=lobbyPath(THREE,start.position), entry=lobbyThreshold(THREE),foyer=vec([-.02,1.42,5.13]);
  runMovie('lobby',TOUR.approach+TOUR.arrival,(_t,clock)=>{
   const ms=clock*(TOUR.approach+TOUR.arrival);
   if(ms<=TOUR.approach){const q=smooth(ms/TOUR.approach);
    atPose(approach.getPointAt(q),startAt.clone().lerp(foyer,smooth(q,.05,.85)),mix(start.fov,58,smooth(q,.25,1)));
   }else{const q=smooth((ms-TOUR.approach)/TOUR.arrival);
    atPose(entry.getPointAt(q),foyer.clone().lerp(vec(shot.target),smooth(q,.20,.98)),mix(58,accurateLens(shot.fov),q));}
  },()=>setMode('lobby'),'Approaching the lobby entrance');
 }
}
function visit(f=level,roomId='living'){
 if(!renderer)return;
 if(f===0||f===4){visitSpecial(f);return;}
 if(f<0){stopMotion();level=f;setMode('cut');return;}
 const previousInside=isInside(), fromCurrent=mode==='exterior'&&cam===pc&&cam.position.z>20&&cam.position.z<42&&Math.abs(cam.position.x)<17&&cam.position.y>10&&cam.position.y<21;
 const first=fromCurrent?snapshot():viewPose({position:exteriorPosition,target:exteriorFocus,fov:standardLens()});
 stopMotion();level=f;chosen=true;room=roomId;
 if(reduced||!facade.userData.balconyDoor){setMode(roomId==='balcony'?'balcony':'room');return;}
 mode='exterior';setVisibility();
 // Exit from a study or another level without moving through slabs; the arrival
 // remains an uninterrupted exterior flight through the actual sliding door.
 const firstTarget=vec(first.position).add(new THREE.Vector3(Math.sin(first.yaw)*Math.cos(first.pitch),Math.sin(first.pitch),Math.cos(first.yaw)*Math.cos(first.pitch)).multiplyScalar(25));
 setCam(first.position,firstTarget.toArray(),false,34,first.fov,true);
 const ap=approachPath(THREE,first.position,f), tr=posesForTour(f), y=tr.threshold[1];
 const lounge=roomShot('living',f,w/h), loungePose=viewPose(lounge);
 const through=thresholdPath(THREE,f);
 const endMode=roomId==='balcony'?'balcony':'room';
 runMovie('visit',TOUR.approach+TOUR.arrival,(_t,clock)=>{
  const ms=clock*(TOUR.approach+TOUR.arrival);
  if(ms<=TOUR.approach){
   document.body.dataset.sequence='approach';
   const q=smooth(ms/TOUR.approach),p=ap.getPointAt(q);
   // Slight legacy camera swing tracks the selected balcony without swinging the
   // physical camera toward a railing post or neighboring roof.
   const lookAt=firstTarget.clone().lerp(vec(tr.gaze),smooth(q,0,.84));
   lookAt.x+=Math.sin(q*Math.PI)**2*.29;
   atPose(p,lookAt,mix(first.fov,59,smooth(q,.25,1)));
  }else{
   document.body.dataset.sequence='threshold';
   const q=smooth((ms-TOUR.approach)/TOUR.arrival),p=through.getPointAt(q);
   const target=vec(tr.gaze).lerp(vec(lounge.target),smooth(q,.15,1));
   atPose(p,target,mix(59,loungePose.fov,smooth(q,0,.85)));
  }
 },()=>{
   room='living';setMode('room');
   if(endMode==='balcony'||roomId!=='living')enterRoom(roomId);
 }, previousInside?'Changing level · Approaching residence':'Approaching '+levelLabel(f));
}
function backToExterior(){
 if(movie){finishMovie();return;}
 if(!isInside()||reduced){stopMotion();setMode('exterior');return;}
 const dest=viewPose({position:exteriorPosition,target:exteriorFocus,fov:standardLens()});
 const f=level, threshold=posesForTour(f),ap=f===4?roofPath(THREE,dest.position):f===0?lobbyPath(THREE,dest.position):approachPath(THREE,dest.position,f);
 if(f===4)threshold.gaze=[.3,15.55,2.9];else if(f===0)threshold.gaze=[0,1.42,5.13];
 let outside=false;
 runMovie('back',TOUR.backFade+TOUR.backFly,(_t,clock)=>{
  const ms=clock*(TOUR.backFade+TOUR.backFly);
  if(ms<=TOUR.backFade){$('fadeCover').style.opacity=String(smooth(ms/TOUR.backFade));return;}
  if(!outside){outside=true;mode='exterior';setVisibility();updateUI();}
  const q=smooth((ms-TOUR.backFade)/TOUR.backFly);
  atPose(ap.getPointAt(1-q),vec(threshold.gaze).lerp(vec(exteriorFocus),q),mix(59,dest.fov,q));
  $('fadeCover').style.opacity=String(1-Math.min(1,q*5));
 },()=>setMode('exterior'),'Returning to the exterior');
}
function enterRoom(id){
 if(!roomIds.includes(id)||!renderer)return;
 if(movie)finishMovie();
 if(level<1||level>3)level=2;
 const prev=mode==='room'?room:mode==='balcony'?'balcony':null;
 if(!prev){visit(level,id);return;}
 const shot=roomShot(id,level,w/h), door=!!facade.userData.balconyDoor;
 const old=walk||heldWalk, rerouted=old?retargetWalk(old,id,door):null;
 const route=rerouted?.route||makeRoute(prev,id,door);
 const start=snapshot(),end=viewPose(shot),fromId=rerouted?.fromId||prev;
 stopMotion();chosen=true;room=id;mode=id==='balcony'?'balcony':'room';setVisibility();
 if(!reduced&&route&&cam===pc&&Math.abs(cam.position.y-(levelY(level)+EYE))<.055){
  walk={route,fromId,to:id,startPose:start,end,distance:0,elapsed:0,last:performance.now(),duration:walkingDuration(route,start,end)};
  updateUI();renderSize();dirty=true;
 }else setMode(mode);
 if(matchMedia('(max-width:800px)').matches)document.querySelector('.scene').scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
}
function advanceWalk(now){
 const wlk=walk;if(!wlk)return;
 const ms=software?Math.min(180,now-wlk.last):Math.min(85,now-wlk.last);
 wlk.elapsed+=ms;wlk.last=now;
 const t=Math.min(1,wlk.elapsed/wlk.duration),p=walkingSample(wlk.route,wlk.startPose,wlk.end,t,wlk.to==='balcony'?1:wlk.fromId==='balcony'?-1:0);
 wlk.distance=p.distance;applyPose(p);dirty=true;
 if(t>=1){walk=null;heldWalk=null;renderSize();setVisibility();chooseShot();updateUI();}
}
function resize(){
 const r=host.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);
 resizeScale=Math.max(1,Math.min(1.65,h/w*1.2));renderSize();pc.aspect=w/h;pc.updateProjectionMatrix();
 if((mode==='top'||mode==='cut')&&cam){orthoSpan=mode==='top'?Math.max(25,26*h/w):Math.max(16.8,21.4*h/w);fitOrtho();}
 if(manualLook&&!walk&&!movie&&isInside()&&cam){pc.fov=mode==='lobby'?accurateLens(lobbyShot.fov):mode==='roof'?accurateLens(roofShot.fov):roomShot(mode==='balcony'?'balcony':room,level,w/h).fov;pc.updateProjectionMatrix();}
 dirty=true;
}
function look(){const c=Math.cos(pitch);target.set(Math.sin(yaw)*c,Math.sin(pitch),Math.cos(yaw)*c).add(cam.position);cam.lookAt(target);dirty=true;}
let pickStart=null;
host.addEventListener('pointerdown',e=>{
 if(!cam||e.button!==0||movie)return;
 if(!manualLook){if(mode==='exterior')pickStart=[e.clientX,e.clientY];return;}
 if(movie||fade||lookDrag)return;
 if(walk){heldWalk=walk;walk=null;renderSize();syncLook();updateUI();}
 lookDrag={p:[e.clientX,e.clientY],id:e.pointerId};host.setPointerCapture(e.pointerId);
});
host.addEventListener('pointermove',e=>{
 if(!lookDrag||!manualLook||lookDrag.id!==e.pointerId)return;
 yaw+=(lookDrag.p[0]-e.clientX)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lookDrag.p[1])*.004,-1.12,1.12);
 lookDrag.p=[e.clientX,e.clientY];look();
});
host.addEventListener('pointerup',e=>{
 if(lookDrag?.id===e.pointerId)lookDrag=null;
 if(!pickStart||mode!=='exterior')return;
 const p=pickStart;pickStart=null;if(Math.hypot(e.clientX-p[0],e.clientY-p[1])>5)return;
 const rect=host.getBoundingClientRect(),ray=new THREE.Raycaster();
 scene.updateMatrixWorld(true);
 ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/w*2-1,1-(e.clientY-rect.top)/h*2),cam);
 // Fit test uses the exact authored model's exterior and intended floor datums.
 const near=ray.intersectObjects([structure,facade],true).find(hit=>hit.point.y>=-.05&&hit.point.y<=17.6);
 if(near){selectFloor(THREE.MathUtils.clamp(Math.floor((near.point.y+.08)/3.66),0,4),true);}
});
host.addEventListener('pointercancel',()=>{lookDrag=null;pickStart=null;});
function orbitKey(k){if(!cam||mode==='plan'||movie||fade)return;if(walk){heldWalk=walk;walk=null;renderSize();syncLook();updateUI();}if(manualLook){if(k==='ArrowLeft')yaw+=.09;if(k==='ArrowRight')yaw-=.09;if(k==='ArrowUp')pitch+=.075;if(k==='ArrowDown')pitch-=.075;pitch=THREE.MathUtils.clamp(pitch,-1.1,1.1);look();}else if(mode==='top'){oc.zoom=THREE.MathUtils.clamp(oc.zoom*(k==='ArrowUp'?1.12:k==='ArrowDown'?.89:1),.5,4);oc.updateProjectionMatrix();}else{const d=cam.position.clone().sub(controls.target),q=new THREE.Spherical().setFromVector3(d);if(k==='ArrowLeft')q.theta-=.105;if(k==='ArrowRight')q.theta+=.105;if(k==='ArrowUp')q.phi-=.07;if(k==='ArrowDown')q.phi+=.07;q.phi=THREE.MathUtils.clamp(q.phi,.08,Math.PI*.48);cam.position.copy(controls.target).add(d.setFromSpherical(q));cam.lookAt(controls.target);controls.update();}dirty=true;}
document.addEventListener('keydown',e=>{if($('guide').open)return;if(e.key==='Escape'){if(movie)finishMovie();else changeMode('exterior');return;}if(e.key.toLowerCase()==='r'&&e.target.tagName!=='INPUT')changeMode(mode);if(e.key.startsWith('Arrow')&&(host.contains(document.activeElement)||document.activeElement===document.body)){e.preventDefault();orbitKey(e.key);}});
$('resetView').onclick=()=>{if(mode==='room')enterRoom(room);else changeMode(mode);};
$('openGuide').onclick=()=>$('guide').showModal();$('closeGuide').onclick=()=>$('guide').close();
function applyMotionChoice(){
 const wasReduced=reduced;
 reduced=readReduced();
 $('motionBadge').hidden=!reduced||$('guide').open;
 $('motionChoice').value=motionChoice;
 $('motionHelp').textContent=reduced
  ?(motionChoice==='system'?'Your device requests reduced motion. ':'')+'Fly-ins and walks are off.'
  :'Fly-ins and walks are on. You can skip a cinematic while it plays.';
 if(controls)controls.enableDamping=!reduced&&!software;
 if(reduced&&!wasReduced&&renderer){
  if(movie)finishMovie();
  if(walk||selectionMotion){const dest=mode;stopMotion();setMode(dest);}
 }
}
$('motionBadge').onclick=()=>{$('guide').showModal();$('motionChoice').focus();};
$('guide').addEventListener('close',applyMotionChoice);
$('motionChoice').onchange=e=>{
 const next=e.target.value;
 if(!['system','full','reduced'].includes(next))return;
 motionChoice=next;
 try{
  if(next==='system')localStorage.removeItem(motionKey);
  else localStorage.setItem(motionKey,next);
 }catch{}
 applyMotionChoice();
};
if(systemMotion.addEventListener)systemMotion.addEventListener('change',applyMotionChoice);
else systemMotion.addListener?.(applyMotionChoice);
applyMotionChoice();
if($('film'))$('film').onclick=playIntro;
if($('skipMotion'))$('skipMotion').onclick=finishMovie;
if($('floorSelect'))$('floorSelect').onchange=e=>selectFloor(+e.target.value);
if($('floorUp'))$('floorUp').onclick=()=>selectFloor(level+1);
if($('floorDown'))$('floorDown').onclick=()=>selectFloor(level-1);
if($('enter'))$('enter').onclick=()=>movie?finishMovie():isInside()?backToExterior():visit(level);
if($('studyClose'))$('studyClose').onclick=()=>{stopMotion();setMode('exterior');};
document.querySelectorAll('[data-study-mode]').forEach(b=>b.onclick=()=>changeMode(b.dataset.studyMode));
document.querySelectorAll('[data-exterior-destination]').forEach(b=>b.onclick=()=>{
 const dest=b.dataset.exteriorDestination;
 if(dest==='lobby')visit(0);
 else if(dest==='roof')visit(4);
 else visit(level>=1&&level<=3?level:2);
});
if($('sound')){
 let sound,tones,toneIndex=0;
 $('sound').onclick=async()=>{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  if(!sound){
   sound=new Audio();
   const note=()=>{
    if(sound.state!=='running')return;
    const o=sound.createOscillator(),g=sound.createGain(),now=sound.currentTime;
    o.type='sine';o.frequency.value=[146.83,220,329.63,440,196,293.66,369.99,246.94][toneIndex++%8]*(isInside()?1:.5);
    o.connect(g).connect(sound.destination);g.gain.setValueAtTime(.0001,now);
    g.gain.linearRampToValueAtTime(.027,now+.14);g.gain.exponentialRampToValueAtTime(.0001,now+3.8);
    o.start(now);o.stop(now+3.8);
   };
   await sound.resume();note();tones=window.setInterval(note,930);
  }else if(sound.state==='running')await sound.suspend();else await sound.resume();
  uiText('sound','Sound '+(sound.state==='running'?'on':'off'));$('sound').setAttribute('aria-pressed',String(sound.state==='running'));
 };
}
const floorCanvas=$('planCanvas');
let planTransform={scale:1,x:0,y:0}, planDrag=null;
function planMove(){
 const svg=floorCanvas.querySelector('svg');if(svg)svg.style.transform='translate('+planTransform.x+'px,'+planTransform.y+'px) scale('+planTransform.scale+')';
}
function fitPlan(){planTransform={scale:1,x:0,y:0};planMove();}
function zoomPlan(f){
 if((mode==='cut'||mode==='top')&&cam===oc){oc.zoom=THREE.MathUtils.clamp(oc.zoom*f,.55,4);oc.updateProjectionMatrix();dirty=true;return;}
 planTransform.scale=THREE.MathUtils.clamp(planTransform.scale*f,.75,3.8);planMove();
}
$('planIn').onclick=()=>zoomPlan(1.24);$('planOut').onclick=()=>zoomPlan(1/1.24);$('planFit').onclick=()=>{if((mode==='cut'||mode==='top')&&cam===oc)chooseShot();else fitPlan();};
floorCanvas.addEventListener('wheel',e=>{e.preventDefault();zoomPlan(e.deltaY<0?1.09:1/1.09);},{passive:false});
floorCanvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.target.closest('[data-room]'))return;planDrag={id:e.pointerId,x:e.clientX,y:e.clientY};
 floorCanvas.dataset.panning='true';floorCanvas.setPointerCapture(e.pointerId);
});
floorCanvas.addEventListener('pointermove',e=>{
 if(planDrag?.id!==e.pointerId)return;planTransform.x+=e.clientX-planDrag.x;planTransform.y+=e.clientY-planDrag.y;
 planDrag.x=e.clientX;planDrag.y=e.clientY;planMove();
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])floorCanvas.addEventListener(ev,()=>{planDrag=null;floorCanvas.dataset.panning='false';});
function namedRoom(el){
 const id=el.closest('[data-room]')?.dataset.room;
 if(!id)return;
 const p=planEngine?.planRooms?.(level).find(x=>x.id===id);
 if(roomIds.includes(p?.view||id)&&level>=1&&level<=3)enterRoom(p?.view||id);
}
floorCanvas.addEventListener('click',e=>namedRoom(e.target));
floorCanvas.addEventListener('keydown',e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();namedRoom(e.target);}
 else if(e.key==='+'||e.key==='=')zoomPlan(1.24);
 else if(e.key==='-')zoomPlan(1/1.24);
 else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();planTransform.x+=e.key==='ArrowLeft'?20:e.key==='ArrowRight'?-20:0;
  planTransform.y+=e.key==='ArrowUp'?20:e.key==='ArrowDown'?-20:0;planMove();
 }
});
function makePlan(){
 const heading=mode==='top'?'Upper view':levelLabel(level)+(mode==='cut'?' · cutaway':' · plan');
 $('planHeading').textContent=heading;
 if(mode==='plan'){
  floorCanvas.innerHTML=planEngine?.renderFloorPlan(level)||'<p>The detailed floor drawing is unavailable.</p>';fitPlan();
 }
 $('planNote').textContent=mode==='top'?'Orthographic roof view. Drag to pan.':mode==='cut'?
  'Roof-off model. Drag to rotate, or select a room to visit.':level>=1&&level<=3?
  'Select a labeled room to visit. Drag blank space to pan.':'Conceptual dimensions, shown from the model.';
 const links=$('studyRooms');if(links){links.replaceChildren();
  if(mode!=='top'&&level>=1&&level<=3)for(const [id,name] of roomItems)button(name,()=>enterRoom(id),links,{studyRoom:id});
 }
}
function animate(now){
 requestAnimationFrame(animate);
 if(document.hidden||!renderer)return;
 const tickDelta=Math.min(.10,Math.max(0,(now-(lastTick||now))/1000));
 lastTick=now;
 if(playing&&now-timeCycleStart>(software?620:160)){const dt=(now-timeCycleStart)/1000;timeCycleStart=now;setTime(time+dt*.24);}
 if(movie)easeMovie(now);
 if(mode==='plan')return;
 if(selectionMotion){
  const {start,from,to,p,q}=selectionMotion,t=THREE.MathUtils.clamp((now-start)/520,0,1);
  cam.position.copy(p).lerp(q,smooth(t));controls.target.copy(from).lerp(to,smooth(t));cam.lookAt(controls.target);dirty=true;
  if(t>=1){selectionMotion=null;controls.enabled=true;controls.update();}
 }
 if(walk)advanceWalk(now);
 if(!manualLook&&!movie&&!selectionMotion)controls?.update();
 if(!reduced&&context.visible){
  weatherClock+=tickDelta;
  if(!software||weatherClock>.204){
   if(context.userData.tick?.(weatherClock,now/1000)){
    scene.userData.motionRevision=(scene.userData.motionRevision||0)+1;dirty=true;
   }
   weatherClock=0;
  }
 }else weatherClock=0;
 if(!dirty||software&&now-lastRendered<65)return;
 lastRendered=now;dirty=false;atmosphere?.updateCamera(cam,!software);renderer.render(scene,cam);
}
function init(){scene=new THREE.Scene();scene.background=new THREE.Color('#baccd0');scene.fog=new THREE.Fog('#baccd0',62,166);
 if(atmosphereBuilder)atmosphere=atmosphereBuilder(THREE,scene);
 structure=buildStructure(THREE);facade=buildFacade(THREE);interior=buildInterior(THREE);context=buildNeighborhood(THREE);
 // Flush exterior apron closes the hero lot; hidden with the district in cutaway.
 const apron=new THREE.Mesh(new THREE.BoxGeometry(16.86,.08,16.12),new THREE.MeshStandardMaterial({color:0xa59d86,roughness:.94}));apron.name='Limestone plot apron';apron.position.set(0,-.105,0);apron.receiveShadow=true;context.add(apron);
 scene.add(structure,facade,interior,context);
 bandRoot=new THREE.Group();bandRoot.name='Selected floor band';
 const trim=new THREE.MeshBasicMaterial({color:0xe5bb63,transparent:true,opacity:.90});
 for(const f of [0,1,2,3,4]){
  const g=new THREE.Group();g.userData.level=f;g.position.y=levelY(f)-.015;
  const rail=(x,z,a,b)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,.045,b),trim);m.position.set(x,0,z);g.add(m);};
  rail(0,f?7.68:6.46,15.36,.036);
  rail(-7.68,.72,.036,13.92);rail(7.68,.72,.036,13.92);rail(0,-6.25,15.36,.036);bandRoot.add(g);
 }
 scene.add(bandRoot);
 if(groundsBuilder){grounds=groundsBuilder(THREE);scene.add(grounds);}
 prepareCutMaterials();
 ambient=new THREE.AmbientLight(0xffedd7,.50);hemi=new THREE.HemisphereLight(0xe8f2ff,0x9a8571,1.35);sun=new THREE.DirectionalLight(0xffefd0,2.1);sun.target.position.set(0,2,0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-25,right:25,top:27,bottom:-25,near:1,far:108});sun.shadow.bias=-.00045;sun.shadow.normalBias=.055;scene.add(ambient,hemi,sun,sun.target);
 const cvs=document.createElement('canvas');let gl=null;try{gl=cvs.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});}catch(_){}
 if(gl){renderer=new THREE.WebGLRenderer({canvas:cvs,context:gl,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;host.append(renderer.domElement);}
 else{software=true;renderer=softwareViewport(THREE,host,scene);}
 resize();new ResizeObserver(resize).observe(host);setTime(13);setVisibility();chooseShot();updateUI();atmosphere?.updateCamera(cam,!software);renderer.render(scene,cam);$('load').hidden=true; requestAnimationFrame(animate);
 if(!reduced&&!location.search)requestAnimationFrame(()=>{if(mode==='exterior'&&!movie)playIntro();});}
await featureModules;
try{init();}catch(e){console.error(e);$('load').textContent='The model could not open on this device. You can still explore the schematic floor plan.';mode='plan';level=1;makePlan();$('planOverlay').hidden=false;$('levelCard').hidden=false;for(const b of $('levels').children){b.onclick=()=>{level=Number(b.dataset.level);makePlan();};}}
