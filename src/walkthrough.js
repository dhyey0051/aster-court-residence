// Concept camera positions correspond to actual clear openings in the apartments.
// X/Z in metre-space, +Z faces the street. Fades are used when a real route does not exist.
export const EYE=1.56;
export const roomItems=[
 ['living','Living room','Seating & media wall'],
 ['kitchen','Kitchen','Island & stone counters'],
 ['dining','Dining','Six-seat table & pendants'],
 ['bedroom','Bedroom 1','Primary suite'],
 ['study','Bedroom 2','Guest room & study'],
 ['bath-1','Bathroom 1','Vanity & shower'],
 ['bath-2','Bathroom 2','Vanity & shower'],
 ['balcony','Balcony','Street & neighborhood'],
];
const hall=[.36,-.43], doorA=[.85,.94], doorB=[.85,3.56];
const entries={
 living:{p:[.88,4.90],look:[-4.40,1.06,2.00],via:[hall,doorA,doorB]},
 dining:{p:[-.14,-.55],look:[-4.75,1.03,-3.47],via:[hall]},
 kitchen:{p:[-4.45,-1.60],look:[-1.15,1.14,-4.90],via:[hall,[-1.86,-1.43]]},
 bedroom:{p:[2.92,5.42],look:[5.90,.97,4.00],via:[hall,doorA,doorB,[2.89,3.56]]},
 study:{p:[2.70,1.17],look:[5.65,.96,1.65],via:[hall,doorA,[2.67,.94]]},
 'bath-1':{p:[1.38,-4.73],look:[2.62,1.20,-4.88],via:[hall,[.36,-2.92],[.36,-4.73]],small:true},
 'bath-2':{p:[1.38,-2.92],look:[2.62,1.18,-3.06],via:[hall,[.36,-2.92]],small:true},
 balcony:{p:[.13,6.76],look:[-1.9,-.86,24.5],via:[hall,doorA,doorB,[.85,5.15],[.66,5.57],[.66,6.55]]},
};
export const roomIds=Object.keys(entries);
export const levelY=l=> l<0? l*4.57:l*3.66;
export function roomShot(id,floor,aspect=1.4){
 const {p,look,small}=entries[id], y=levelY(floor), v=aspect<.8?78:62;
 return {position:[p[0],y+EYE,p[1]],target:[look[0],y+look[1],look[2]],fov:small?Math.min(89,v+11):v};
}
export function makeRoute(from,to,hasBalconyDoor=false){
 if(!entries[from]||!entries[to]||from===to)return null;
 if(!hasBalconyDoor&&(from==='balcony'||to==='balcony'))return null;
 const a=[...entries[from].via,entries[from].p], b=[...entries[to].via,entries[to].p];
 let n=0;while(n+1<a.length&&n+1<b.length&&a[n+1]===b[n+1])n++;
 return makeArcRoute(a.slice(n).reverse().concat(b.slice(n+1)), .085);
}
function measure(points){
 const unique=points.filter((p,i)=>i===0||Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])>1e-5),lengths=[0];
 for(let i=1;i<unique.length;i++)lengths.push(lengths.at(-1)+Math.hypot(unique[i][0]-unique[i-1][0],unique[i][1]-unique[i-1][1]));
 return {points:unique,lengths,distance:lengths.at(-1)};
}
function makeArcRoute(points,round=.082){
 // Centripetal source route adapted with conservative local corner fillets
 // rather than an unconstrained spline. Door intersections stay straight.
 if(points.length<3||!round)return measure(points);
 const out=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1];
  const ab=Math.hypot(a[0]-b[0],a[1]-b[1]),bc=Math.hypot(c[0]-b[0],c[1]-b[1]);
  if(ab<.05||bc<.05){out.push(b);continue;}
  const x=Math.min(round,ab*.2),z=Math.min(round,bc*.2);
  const p=[b[0]+(a[0]-b[0])*x/ab,b[1]+(a[1]-b[1])*x/ab];
  const q=[b[0]+(c[0]-b[0])*z/bc,b[1]+(c[1]-b[1])*z/bc];
  for(let step=0;step<=6;step++){
   const t=step/6,u=1-t;out.push([p[0]*u*u+2*b[0]*u*t+q[0]*t*t,p[1]*u*u+2*b[1]*u*t+q[1]*t*t]);
  }
 }
 out.push(points.at(-1));return measure(out);
}
export function retargetWalk(walk,to,hasBalconyDoor){
 const old=walk.route, at=walk.distance??0, p=pointAt(old,at);
 const routes=[];
 for(const i of [0,1]){
  const id=i?walk.to:walk.fromId,newRoute=makeRoute(id,to,hasBalconyDoor);
  if(!newRoute&&id!==to)continue;
  const left=i?old.points.filter((_,j)=>old.lengths[j]>at):old.points.filter((_,j)=>old.lengths[j]<at).reverse();
  routes.push({route:measure([p,...left,...(newRoute?.points.slice(1)||[])]),fromId:id});
 }
 return routes.sort((a,b)=>a.route.distance-b.route.distance)[0]??null;
}
export function pointAt(route,d){
 if(route.points.length===1)return route.points[0];
 let k=1;
 d=Math.max(0,Math.min(d,route.distance));
 while(k<route.lengths.length-1&&route.lengths[k]<d)k++;
 const a=route.points[k-1],b=route.points[k],f=(d-route.lengths[k-1])/(route.lengths[k]-route.lengths[k-1]||1);
 return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
}


// 99 Miles movement numbers retained, with Aster's actual floor graph & threshold.
export const TOUR={approach:2650,arrival:1400,backFade:350,backFly:1700,intro:9300,eye:EYE};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const wrapAngle=x=>Math.atan2(Math.sin(x),Math.cos(x));
export const smooth=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const angleMix=(a,b,t)=>a+wrapAngle(b-a)*t;
export function pace(t){
 const k=.19;t=clamp(t);
 if(t<k)return t*t/(2*k*(1-k));
 if(t>1-k)return 1-pace(1-t);
 return (t-k*.5)/(1-k);
}
export function posesForTour(level){
 const y=levelY(level)+EYE;
 return {
  threshold:[.66,y,7.99], landing:[.66,y,6.63],
  inner:[.66,y,5.58], gaze:[.35,y,4.15],
  focus:[0,y,5.76]
 };
}
export function walkingDuration(route,start,end){
 return Math.max(1100,route.distance/1.72*1000+620,Math.abs(wrapAngle(end.yaw-start.yaw))/1.28*1000);
}
export function walkingSample(route,start,end,t,balcony=0){
 if(t<=0)return {...start,distance:0};if(t>=1)return {...end,distance:route.distance};
 const k=pace(t),d=k*route.distance,p=pointAt(route,d),ahead=pointAt(route,d+.74),behind=pointAt(route,d-.28),
       fade=Math.sin(Math.PI*t)**2*Math.min(1,route.distance/3),
       pathAngle=Math.atan2(ahead[0]-behind[0],ahead[1]-behind[1]),
       guide=angleMix(start.yaw,pathAngle,smooth(t,0,Math.min(.36,.24+.16/Math.max(route.distance,.25)))),
       arrive=smooth(k,Math.max(.52,1-1.45/Math.max(route.distance,.1)),1),
       yaw=angleMix(guide,end.yaw,arrive)+balcony*.095*fade;
 const eye=mix(start.position[1],end.position[1],k)+.012*fade*Math.sin(d*5.2);
 return {position:[p[0],eye,p[1]],yaw,pitch:mix(start.pitch,end.pitch,smooth(t))+(balcony?.075:.058)*fade,
         fov:mix(start.fov,end.fov,smooth(t,0,.85)),distance:d};
}


export const EXTERIOR_POSITION=[11.9,15.5,33.0];
export const EXTERIOR_FOCUS=[0,7.5,0];
export function introPath(T){
 return new T.CatmullRomCurve3([[-31,28,54],[-15,22,46],[-.15,18,37],EXTERIOR_POSITION].map(p=>new T.Vector3(...p)),false,'centripetal');
}
export function approachPath(T,position,level){
 const tr=posesForTour(level), y=tr.threshold[1],from=new T.Vector3(...position);
 const nearFront=from.z>15&&Math.abs(from.x)<27&&from.y>8.2;
 const path=nearFront?[[2.95,Math.max(y+1.1,13.05),18.2],[.66,y+.38,11.40],tr.threshold]:
  [[from.x,Math.max(from.y,22.0),from.z],[.66,22.0,20.0],[.66,Math.max(y+1.1,13.05),17.20],[.66,y+.38,11.40],tr.threshold];
 return new T.CatmullRomCurve3([from,...path.map(p=>new T.Vector3(...p))],false,'centripetal');
}
export function thresholdPath(T,level){
 const tr=posesForTour(level);
 return new T.CatmullRomCurve3([tr.threshold,tr.landing,tr.inner,roomShot('living',level).position].map(p=>new T.Vector3(...p)),false,'centripetal');
}


export const roofShot={position:[.13,16.24,3.65],target:[-3.35,15.92,2.40],fov:62};
export function roofPath(T,position=EXTERIOR_POSITION){
 const first=new T.Vector3(...position);
 const anchors=position[2]>17&&Math.abs(position[0])<26&&position[1]>10?
 [[7.9,22.5,21.6],[.22,21.1,10.4],[.13,18.3,6.2],roofShot.position]:
 [[position[0],Math.max(23.4,position[1]),position[2]],[.22,23.4,10.4],[.13,18.3,6.2],roofShot.position];
 return new T.CatmullRomCurve3([first,...anchors.map(p=>new T.Vector3(...p))],false,'centripetal');
}
export function lobbyPath(T,position=EXTERIOR_POSITION){
 return new T.CatmullRomCurve3([position,[1.85,12.65,19.5],[.015,5.53,12.6],[0,1.56,8.45]].map(p=>new T.Vector3(...p)),false,'centripetal');
}
export const lobbyShot={position:[0,1.56,5.03],target:[-.27,1.22,1.85],fov:63};
export function lobbyThreshold(T){
 return new T.CatmullRomCurve3([[0,1.56,8.45],[0,1.56,6.72],[0,1.56,5.52],lobbyShot.position].map(p=>new T.Vector3(...p)),false,'centripetal');
}
