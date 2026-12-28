/* Aster Court | presentation drawings of the furnished browser model.
 * Coordinates are metres in structure.js/interior.js/facade.js, +Z to street.
 * Horizontal plan cut is schematic rather than architectural approval.
 */
const SCALE=38.0, CX=420, CY=340, VIEW='0 0 820 720';
const sx=x=>+(CX+x*SCALE).toFixed(2), sy=z=>+(CY+z*SCALE).toFixed(2), su=n=>+(SCALE*n).toFixed(2);
const safe=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const rooms={
  living:['Living room','Linen sofa, twin reading chairs and walnut media wall.','living'],
  dining:['Dining room','Six seats beneath a cluster of opal pendants.','dining'],
  kitchen:['Open kitchen','Stone island, integrated hob, sink and countertop.','kitchen'],
  bedroom:['Primary bedroom','Double bed, bedside tables and a window-side setting.','bedroom'],
  study:['Second bedroom','Single bed and a compact study desk.','study'],
  balcony:['Street balcony','Full-width balcony with glazed balustrade and planting.','balcony'],
  'bath-1':['Bath 1','Honed floor, basin, WC and shower.'],
  'bath-2':['Bath 2','Second bath beside the circulation core.'],
  gallery:['Entry gallery','Open circulation connecting the apartment and service core.'],
  core:['Stair and lift','Dog-leg stair and passenger lift landing.'],
  parkwest:['West parking','Four marked parking bays.'],
  parkeast:['East parking','Two marked parking bays beside the core.'],
  drive:['Drive aisle','Shared circulation between marked parking bays.'],
  lobby:['Lobby','Recessed pedestrian entrance between the garage portals.'],
  'garage-w':['Garage west','Frontage garage zone aligned with the west shutter.'],
  'garage-e':['Garage east','Frontage garage zone aligned with the east shutter.'],
  'service-court':['Ground court','Open portion of the current model behind the frontage.'],
  solar:['Solar bank','Six modeled panels at the rear of the roof garden.'],
  lawn:['Garden lawn','Planted court between the solar bank and lounge pergola.'],
  pergola:['Pergola lounge','Two roof seats beneath the west pergola.'],
  'roof-dining':['Terrace dining','Alfresco table and seating beneath the east pergola.'],
};
const apartmentIds=['living','dining','kitchen','bedroom','study','bath-1','bath-2','gallery','core','balcony'];
const idList=l=>l<0?['parkwest','parkeast','drive','core']:l===0?['garage-w','garage-e','lobby','service-court','core']:l===4?['solar','lawn','pergola','roof-dining','core']:apartmentIds;
export function planRooms(level=1){
  return idList(normalize(level)).map(id=>({id,label:rooms[id][0],description:rooms[id][1],view:rooms[id][2]||null}));
}
function normalize(n){n=Number(n);return Number.isInteger(n)&&n>=-2&&n<=4?n:1;}
const sty=`
 .ac-sheet{font-family:system-ui,Arial,sans-serif;isolation:isolate}
 .ac-sheet *{vector-effect:non-scaling-stroke}
 .ac-sheet .paper{fill:#fbf8ef;stroke:#d9ceba;stroke-width:1}
 .ac-sheet .border{fill:none;stroke:#dfd4c2;stroke-width:1}
 .ac-sheet .wall{fill:#263831;stroke:#263831;stroke-width:.55}
 .ac-sheet .party{fill:#30443a;stroke:#30443a;stroke-width:.35}
 .ac-sheet .retaining{fill:url(#ac-rc);stroke:#384d42;stroke-width:.95}
 .ac-sheet .extent{fill:none;stroke:#66796b;stroke-width:.8;stroke-dasharray:4 4}
 .ac-sheet .fitting{fill:#e6d7bd;stroke:#7f735f;stroke-width:.85}
 .ac-sheet .cream{fill:#f4ebd7;stroke:#8e826a;stroke-width:.9}
 .ac-sheet .oak{fill:#d4b895;stroke:#786346;stroke-width:.9}
 .ac-sheet .cloth{fill:#d7ccad;stroke:#8b7d64;stroke-width:.8}
 .ac-sheet .accent{fill:#b7bf9f;stroke:#6d775c;stroke-width:.8}
 .ac-sheet .tile{fill:url(#ac-tile);stroke:#a2a89a;stroke-width:.55}
 .ac-sheet .deck{fill:url(#ac-deck);stroke:#a58f73;stroke-width:.65}
 .ac-sheet .outline{fill:none;stroke:#5c7265;stroke-width:.9}
 .ac-sheet .small-line{fill:none;stroke:#8b816b;stroke-width:.65}
 .ac-sheet .dark-line{fill:none;stroke:#526559;stroke-width:1}
 .ac-sheet .sink{fill:#dbe4d9;stroke:#687e73;stroke-width:.9}
 .ac-sheet .leaf{fill:#a5b695;stroke:#627b60;stroke-width:.8}
 .ac-sheet .glass{fill:#c7dcd5;stroke:#608d82;stroke-width:.9}
 .ac-sheet .glass-line{fill:none;stroke:#426e64;stroke-width:.8}
 .ac-sheet .door-leaf{fill:none;stroke:#775632;stroke-width:1.5}
 .ac-sheet .swing{fill:none;stroke:#8a633a;stroke-width:.85;stroke-dasharray:3 1.6}
 .ac-sheet .arrow{fill:#40584a;stroke:none}
 .ac-sheet .leader{fill:none;stroke:#8a8068;stroke-width:.65}
 .ac-sheet .dimrule{fill:none;stroke:#756f61;stroke-width:.75}
 .ac-sheet .dim{fill:#4d574b;font:11px system-ui,Arial,sans-serif;letter-spacing:.045em}
 .ac-sheet .tick{fill:#587565;font:9px ui-monospace,Consolas,monospace;letter-spacing:.11em}
 .ac-sheet .micro{fill:#525e52;font:10px system-ui,Arial,sans-serif;letter-spacing:.045em}
 .ac-sheet .room-label{fill:#21372a;font:700 13px system-ui,Arial,sans-serif;letter-spacing:.014em;paint-order:stroke;stroke:#fbf8ef;stroke-width:2.5px;stroke-linejoin:round}
 .ac-sheet g[data-room]{cursor:pointer;outline:none}
 .ac-sheet g[data-room] .hit{fill:#fff;fill-opacity:0;stroke:none}
 .ac-sheet g[data-room]:hover .hit,.ac-sheet g[data-room]:focus-visible .hit,.ac-sheet g[data-room][aria-pressed=true] .hit{fill:#9aae87;fill-opacity:.26;stroke:#4a765c;stroke-width:1.1;stroke-dasharray:2 2}
 .ac-sheet g[data-room]:focus-visible .room-label,.ac-sheet g[data-room]:hover .room-label{fill:#183f29;stroke:#fff9eb}
 .ac-sheet .car{fill:#d2d5cc;stroke:#596d5f;stroke-width:.95}
 .ac-sheet .car-window{fill:#a2afa2;stroke:#687c70;stroke-width:.65}
 .ac-sheet .bay-line{fill:none;stroke:#a58e62;stroke-width:.95}
 .ac-sheet .parking-label{fill:#637263;font:9px ui-monospace,Consolas,monospace;letter-spacing:.08em}
 .ac-sheet .solar{fill:#657b79;stroke:#375853;stroke-width:.9}
 .ac-sheet .solar-grid{fill:none;stroke:#ced6c8;stroke-width:.5}
 .ac-sheet .roofbay{fill:#eadcc1;fill-opacity:.66;stroke:none}
 .ac-sheet .pergola-over{fill:none;stroke:#816f51;stroke-width:.8;stroke-dasharray:4 3}
`;
const defs=`
<defs>
 <pattern id="ac-tile" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#e1e8dd"/><path d="M0 0H10M0 0V10" fill="none" stroke="#b1c1b3" stroke-width=".45"/></pattern>
 <pattern id="ac-deck" width="9" height="10" patternUnits="userSpaceOnUse"><rect width="9" height="10" fill="#eee2cb"/><path d="M0 0V10" stroke="#ccb393" stroke-width=".48"/></pattern>
 <pattern id="ac-rc" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#c3c7bb"/><path d="M0 0V5" stroke="#849286" stroke-width=".65"/></pattern>
 <pattern id="ac-lawn" width="14" height="11" patternUnits="userSpaceOnUse"><rect width="14" height="11" fill="#d4ddbb"/><path d="M3 8l2-2m6-1l-1 2" stroke="#9aab87" fill="none" stroke-width=".6"/></pattern>
</defs>`;
function drawing(){
  const layer={wash:[],furniture:[],walls:[],openings:[],select:[],margin:[]};
  const tag=(l,t,attrs,body)=>layer[l].push('<'+t+Object.entries(attrs).map(([k,v])=>' '+k+'="'+safe(v)+'"').join('')+(body==null?'/>' :'>'+body+'</'+t+'>'));
  const rect=(l,x0,z0,x1,z1,cl,attrs={})=>tag(l,'rect',{x:sx(x0),y:sy(z0),width:su(x1-x0),height:su(z1-z0),class:cl,...attrs});
  const round=(l,x,z,w,d,cl,r=.09)=>rect(l,x-w/2,z-d/2,x+w/2,z+d/2,cl,{rx:su(r)});
  const line=(l,x,z,X,Z,cl,attrs={})=>tag(l,'line',{x1:sx(x),y1:sy(z),x2:sx(X),y2:sy(Z),class:cl,...attrs});
  const cir=(l,x,z,r,cl,attrs={})=>tag(l,'circle',{cx:sx(x),cy:sy(z),r:su(r),class:cl,...attrs});
  const path=(l,d,cl,attrs={})=>tag(l,'path',{d,class:cl,...attrs});
  const poly=(l,pts,cl,attrs={})=>tag(l,'polygon',{points:pts.map(([x,z])=>sx(x)+','+sy(z)).join(' '),class:cl,...attrs});
  const text=(l,x,z,txt,cl='micro',extra={})=>tag(l,'text',{x:sx(x),y:sy(z),class:cl,'text-anchor':'middle',...extra},safe(txt));
  const fill=(a,c)=>rect('wash',...a,'',{fill:c});
  const wall=(x,z,X,Z,t=.15,cl='wall')=>x===X?rect('walls',x-t/2,Math.min(z,Z),x+t/2,Math.max(z,Z),cl):rect('walls',Math.min(x,X),z-t/2,Math.max(x,X),z+t/2,cl);
  const window=(axis,fix,a,b,t=.14,cls='window')=>{
    if(axis==='x'){
      rect('openings',fix-t/2,a,fix+t/2,b,'glass',{'data-opening':cls});
      line('openings',fix,a+.035,fix,b-.035,'glass-line');
      for(const z of [a,b])line('openings',fix-t/2,z,fix+t/2,z,'glass-line');
      if(b-a>1.45)line('openings',fix-t/2,(a+b)/2,fix+t/2,(a+b)/2,'glass-line');
    }else{
      rect('openings',a,fix-t/2,b,fix+t/2,'glass',{'data-opening':cls});
      line('openings',a+.035,fix,b-.035,fix,'glass-line');
      for(const x of [a,b])line('openings',x,fix-t/2,x,fix+t/2,'glass-line');
      if(b-a>1.45)line('openings',(a+b)/2,fix-t/2,(a+b)/2,fix+t/2,'glass-line');
    }
  };
  const apertureWall=(axis,fix,min,max,holes,t=.14)=>{
    let a=min;
    for(const [lo,hi] of holes){
      if(lo>a){if(axis==='x')wall(fix,a,fix,lo,t);else wall(a,fix,lo,fix,t);}
      window(axis,fix,lo,hi,t);a=hi;
    }
    if(a<max){if(axis==='x')wall(fix,a,fix,max,t);else wall(a,fix,max,fix,t);}
  };
  // One swinging leaf cut into physical wall opening using true radius and sweep.
  const door=(x,z,closedX,closedZ,openX,openZ,name)=>{
    const r=Math.hypot(closedX,closedZ),sweep=closedX*openZ-closedZ*openX>0?1:0;
    line('openings',x,z,x+openX,z+openZ,'door-leaf',{'data-opening':'swing','aria-label':name});
    path('openings',`M${sx(x+closedX)} ${sy(z+closedZ)} A${su(r)} ${su(r)} 0 0 ${sweep} ${sx(x+openX)} ${sy(z+openZ)}`,'swing');
    cir('openings',x,z,.027,'door-leaf');
  };
  const selectable=(id,bounds,ls,textX,textZ,small=false)=>{
    const [x,z,X,Z]=bounds, [label,des,v]=rooms[id];
    const attr={'data-room':id,tabindex:0,role:'button','aria-label':label+': '+des,...(v?{'data-view':v}:{})};
    const r='<rect class="hit" x="'+sx(x)+'" y="'+sy(z)+'" width="'+su(X-x)+'" height="'+su(Z-z)+'" rx="2"/>';
    const ts=ls.map((name,i)=>'<text class="room-label"'+(small?' style="font-size:10.7px"':'')+' x="'+sx(textX)+'" y="'+sy(textZ+i*.35)+'" text-anchor="middle">'+safe(name)+'</text>').join('');
    tag('select','g',attr,'<title>'+safe(label)+' — '+safe(des)+'</title>'+r+ts);
  };
  return {layer,tag,rect,round,line,cir,path,poly,text,fill,wall,window,apertureWall,door,selectable};
}
function core(d,l,showDoor=true){
 const {fill,wall,window,line,cir,poly,rect,text,door,selectable}=d;
 fill([2.95,-5.86,7.43,-1.14],'#e5e2d1');
 wall(2.99,-5.89,2.99,-1.15,.135,'party');wall(4.83,-5.84,4.83,-1.15,.12,'party');
 wall(3.00,-5.79,4.84,-5.79,.12,'party');wall(3.00,-3.44,4.83,-3.44,.12,'party');
 wall(3.00,-1.18,3.28,-1.18,.14,'party');wall(4.55,-1.18,4.88,-1.18,.14,'party');
 rect('furniture',3.13,-5.61,4.69,-3.59,'outline');
 rect('furniture',3.26,-5.41,4.56,-3.75,'cream');
 line('furniture',3.26,-5.41,4.56,-3.75,'small-line');line('furniture',3.26,-3.75,4.56,-5.41,'small-line');
 window('z',-1.18,3.28,4.55,.1,'lift');
 line('openings',3.92,-1.27,3.92,-1.10,'glass-line');
 // Stair flights and return drawn at their modeled world positions.
 rect('furniture',4.94,-5.81,7.39,-4.9,'cream');rect('furniture',4.89,-2.04,7.39,-1.12,'cream');
 const z0=-4.91,z1=-2.01,t=l<0?13:11;
 for(const x of [5.50,6.78]){
  rect('furniture',x-.55,z0,x+.55,z1,'fitting');
  for(let i=1;i<t;i++){const z=z0+(z1-z0)*i/t;line('furniture',x-.55,z,x+.55,z,'small-line');}
 }
 line('furniture',5.50,-2.25,5.50,-4.62,'dark-line');
 line('furniture',6.78,-4.62,6.78,-2.25,'dark-line');
 poly('furniture',[[5.50,-4.67],[5.42,-4.42],[5.58,-4.42]],'arrow');
 poly('furniture',[[6.78,-2.20],[6.70,-2.44],[6.86,-2.44]],'arrow');
 cir('furniture',5.50,-2.33,.044,'fitting');
 text('furniture',3.91,-2.52,'LIFT','tick');text('furniture',6.1,-5.22,'RETURN','tick');
 if(l===4&&showDoor){
   wall(2.99,-5.92,2.99,-1.12,.15,'party');wall(2.99,-5.84,7.38,-5.84,.15,'party');
   wall(7.35,-5.84,7.35,-1.12,.16,'party');
   wall(4.9,-1.15,5.79,-1.15,.15,'party');wall(6.68,-1.15,7.41,-1.15,.15,'party');
   door(6.68,-1.15,-.89,0,0,-.89,'Roof stair door');
 }
 selectable('core',[2.98,-5.82,7.42,-1.19],['STAIR + LIFT'],5.22,-1.48,true);
}
function apartment(d,l){
  const {fill,rect,round,cir,line,path,wall,window,apertureWall,door,selectable,text}=d;
  const base='#f2e8d7', cool='#e5e8db';
  fill([-7.52,-6.03,7.52,6.06],base);
  fill([-7.45,-.02,1.70,6.05],'#f1e6d2');
  fill([-7.45,-5.99,-2.74,-.02],'#eee5d4');
  fill([-2.74,-5.99,.78,-1.98],'#ece8d8');
  fill([1.73,.10,7.47,2.70],'#efe7d6');
  fill([1.73,2.78,7.47,6.05],'#f1e8d8');
  rect('wash',.88,-5.79,2.89,-3.95,'tile');rect('wash',.88,-3.83,2.89,-2.04,'tile');
  rect('wash',-7.52,6.10,7.52,7.47,'deck');
  apertureWall('x',-7.53,-6.04,6.12,[[-4.92,-2.95],[-.93,1.04],[2.56,4.64]]);
  apertureWall('x',7.53,-6.04,6.12,[[-4.66,-3.52],[-.56,1.42],[2.58,4.70]]);
  apertureWall('z',-6.03,-7.60,7.60,[[-6.36,-4.44],[-2.8,-.81],[.40,1.67]]);
  for(const x of [-7.40,7.40]) wall(x,5.85,x,6.1,.30);
  for(let j=0;j<8;j++){
    const x=-7.36+j*1.84;
    window('z',6.10,x+.023,x+1.819,.11,j%2===0?'sliding-glazing':'window');
    if(j%2===0){
      line('openings',x+.29,6.29,x+1.56,6.29,'glass-line');
      line('openings',x+1.39,6.22,x+1.56,6.29,'glass-line');
      line('openings',x+1.39,6.36,x+1.56,6.29,'glass-line');
    }
  }
  line('openings',-7.51,6.14,-7.51,7.46,'glass-line');
  line('openings',7.51,6.14,7.51,7.46,'glass-line');
  for(const z of [7.44,7.51])line('openings',-7.51,z,7.51,z,'glass-line');
  for(let j=0;j<11;j++)line('openings',-7.48+j*1.495,7.42,-7.48+j*1.495,7.54,'dark-line');
  for(const [a,b] of [[.1,.45],[1.43,3.08],[4.04,5.98]])wall(1.71,a,1.71,b,.115,'party');
  wall(1.71,.09,7.41,.09,.115,'party');wall(1.71,2.74,7.41,2.74,.115,'party');
  wall(-6.98,-.02,-2.56,-.02,.115,'party');
  for(const [a,b] of [[-5.90,-5.18],[-4.28,-3.38],[-2.46,-1.98]])wall(.82,a,.82,b,.115,'party');
  wall(.82,-3.88,2.92,-3.88,.115,'party');wall(.82,-1.98,2.92,-1.98,.115,'party');
  door(1.71,1.43,0,-.98,.98,0,'Second bedroom door');door(1.71,4.04,0,-.96,.96,0,'Primary bedroom door');
  door(.82,-5.18,0,.90,.90,0,'Bath 1 door');door(.82,-3.38,0,.92,.92,0,'Bath 2 door');
  const f='furniture';
  function chair(x,z,ang=0,material='cloth'){
    const id=cir;
    const tr='rotate('+ang+' '+sx(x)+' '+sy(z)+')';
    rect(f,x-.30,z-.29,x+.30,z+.29,material,{rx:'4',transform:tr});
    line(f,x-.26,z-.22,x+.26,z-.22,'small-line',{transform:tr});
  }
  function plant(x,z,r=.20){
    cir(f,x,z,r,'oak');
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5+.4;cir(f,x+Math.cos(a)*r*.49,z+Math.sin(a)*r*.49,r*.53,'leaf');}
    cir(f,x,z,r*.50,'accent');
  }
  round(f,-3.2,2.45,5.12,3.63,'cloth',.16);round(f,-3.2,2.45,4.94,3.43,'cream',.14);
  round(f,-3.58,3.58,3.85,1.03,'cloth',.13);round(f,-3.58,3.98,3.63,.23,'oak',.05);
  for(let j=0;j<3;j++)round(f,-4.79+j*1.2,3.48,1.12,.72,'cream',.09);
  for(const x of [-5.42,-1.74])round(f,x,3.55,.22,.93,'cloth',.06);
  for(const z of [1.42,2.55])chair(-5.63,z,-90,'oak');
  cir(f,-3.64,2.12,.62,'fitting');cir(f,-2.92,1.82,.35,'fitting');
  round(f,-4.76,.34,3.16,.54,'oak',.045);round(f,-4.76,.12,1.96,.104,'fitting',.02);
  round(f,1.38,4.92,.38,1.58,'oak',.04);
  plant(-6.54,4.97,.32);plant(-6.82,-5.10,.26);
  round(f,-4.65,-3.34,4.26,3.31,'cloth',.12);round(f,-4.65,-3.35,2.78,1.05,'oak',.31);
  for(const x of [-5.53,-4.65,-3.77]){chair(x,-4.14);chair(x,-2.55,180);}
  cir(f,-4.79,-3.37,.10,'accent');
  round(f,-1.31,-5.45,3.50,.72,'fitting',.035);round(f,-1.18,-3.66,2.36,.92,'cream',.041);
  round(f,-1.95,-5.44,.53,.34,'sink',.05);
  line(f,-1.95,-5.67,-1.95,-5.54,'dark-line');
  round(f,-.37,-5.43,.69,.49,'outline',.03);
  for(const x of [-.53,-.21])for(const z of [-5.54,-5.32])cir(f,x,z,.071,'outline');
  for(const x of [-1.70,-.78])cir(f,x,-2.85,.19,'oak');
  for(const [z,w] of [[4.33,1.73],[1.45,1.04]]){
    round(f,5.52,z,3.33,w+.64,'cloth',.08);round(f,5.60,z,2.18,w+.12,'oak',.06);
    round(f,5.58,z,2.11,w+.025,'cream',.09);round(f,4.99,z,.47,w+.08,'accent',.05);
    for(const side of [-1,1]){
      round(f,6.29,z+side*w*.24,.41,w*.43,'cream',.08);
      cir(f,6.32,z+side*(w*.5+.33),.23,'oak');
    }
    round(f,6.81,z,.20,w+.38,'oak',.025);
  }
  round(f,3.74,4.33,.55,1.36,'accent',.045);
  round(f,3.18,.51,1.43,.48,'oak',.045);chair(3.17,1.11,180);
  for(let j=0;j<4;j++)round(f,2.44+j*.78,2.56,.70,.22,'oak',.035);
  plant(2.38,5.27,.13);
  for(const z of [-4.80,-2.95]){
    round(f,2.61,z-.28,.48,.69,'fitting',.035);round(f,2.59,z-.28,.44,.58,'cream',.105);
    round(f,2.55,z-.28,.29,.42,'sink',.11);round(f,1.68,z+.38,.51,.60,'cream',.23);
    round(f,1.68,z+.65,.49,.16,'fitting',.02);cir(f,1.68,z+.38,.108,'sink');
    line(f,2.25,z+.44,2.88,z+.44,'glass-line');
    line(f,2.25,z+.44,2.25,z+.73,'glass-line');
    cir(f,2.64,z+.59,.035,'dark-line');
  }
  for(const [x,w] of [[-6.57,1.22],[6.52,1.48]]){
    round(f,x,7.03,w,.37,'oak',.03);
    for(let j=0;j<4;j++)cir(f,x-w*.36+j*w*.24,7.03,.153,'leaf');
  }
  round(f,l%2===1?-3.31:3.35,6.67,.76,.64,'cloth',.055);
  cir(f,l%2===1?-2.43:2.46,6.72,.20,'oak');
  core(d,l,false);
  selectable('living',[-7.45,.10,1.65,6.01],['LIVING ROOM'],-3.35,5.22);
  selectable('dining',[-7.45,-5.94,-2.85,-.10],['DINING'],-4.65,-1.44);
  selectable('kitchen',[-2.82,-5.95,.73,-1.98],['OPEN','KITCHEN'],-1.03,-4.70,true);
  selectable('gallery',[-2.50,-1.89,1.65,.08],['ENTRY GALLERY'],-.08,-.75,true);
  selectable('study',[1.79,.15,7.46,2.71],['BEDROOM 02'],5.15,2.15,true);
  selectable('bedroom',[1.79,2.81,7.46,5.98],['PRIMARY BEDROOM'],5.30,5.54);
  selectable('bath-1',[.89,-5.9,2.88,-3.94],['BATH 01'],1.84,-5.55,true);
  selectable('bath-2',[.89,-3.81,2.88,-2.04],['BATH 02'],1.82,-3.55,true);
  selectable('balcony',[-7.48,6.16,7.48,7.43],['STREET BALCONY'],0,6.91,true);
}
function basement(d,l){
 const {fill,wall,round,rect,line,cir,path,poly,text,selectable}=d;
 fill([-7.52,-6.03,7.52,6.04],'#edeade');
 for(const side of [-1,1])wall(side*7.51,-6.1,side*7.51,6.10,.18,'retaining');
 for(const side of [-1,1])wall(-7.42,side*6.01,7.42,side*6.01,.18,'retaining');
 const bays=[[-4.75,-4.38],[-4.75,-1.50],[-4.75,1.38],[-4.75,4.22],[4.78,.40],[4.78,3.54]];
 for(let i=0;i<bays.length;i++){
   const [x,z]=bays[i],b=x+Math.sign(x)*2.33;
   for(const e of [-1,1])line('furniture',x-2.42,z+e*1.27,x+2.42,z+e*1.27,'bay-line');
   line('furniture',b,z-1.27,b,z+1.27,'bay-line');
   round('furniture',b-Math.sign(b)*.35,z,.19,1.22,'fitting',.025);
   if((i+l+4)%5!==0){
     round('furniture',x,z,4.11,1.72,'car',.35);round('furniture',x,z,2.22,1.39,'car-window',.25);
     line('furniture',x-.76,z-.60,x-.76,z+.60,'small-line');line('furniture',x+.50,z-.60,x+.50,z+.60,'small-line');
     for(const side of [-1,1]){round('furniture',x-Math.sign(x)*1.98,z+side*.52,.095,.34,'cream',.033);round('furniture',x+Math.sign(x)*1.98,z+side*.52,.095,.34,'oak',.027);}
   }
   text('furniture',i<4?x+2.13:x-2.13,z-.82,String(i+1).padStart(2,'0'),'parking-label');
 }
 for(const z of [-3.1,2.35]){
   line('furniture',-.10,z+.36,-.10,z-.36,'bay-line');
   poly('furniture',[[-.10,z-.40],[-.24,z-.10],[.04,z-.10]],'arrow');
 }
 for(const x of [-7,7])for(const z of [-5.3,-2.5,.3,3.1])round('furniture',x,z,.31,.34,'retaining',0);
 core(d,l,false);
 selectable('parkwest',[-7.34,-5.83,-2.15,5.79],['WEST PARKING'],-4.48,5.70,true);
 selectable('parkeast',[2.33,-1.09,7.33,5.79],['EAST PARKING'],4.80,5.70,true);
 selectable('drive',[-2.14,-5.75,2.24,5.75],['DRIVE AISLE'],0,.08,true);
}
function ground(d){
 const {rect,wall,apertureWall,fill,window,line,round,door,selectable}=d;
 fill([-7.52,-6.03,7.52,6.06],'#eee6d7');
 apertureWall('x',-7.53,-6.04,6.10,[[-4.92,-2.95],[-.93,1.04],[2.56,4.64]]);
 apertureWall('x',7.53,-6.04,6.10,[[-4.66,-3.52],[-.56,1.42],[2.58,4.70]]);
 apertureWall('z',-6.03,-7.6,7.6,[[-6.36,-4.44],[-2.80,-.81],[.40,1.67]]);
 for(const side of [-1,1]) {
   const x=side*4.37;
   rect('wash',x-2.89,2.48,x+2.89,6.08,'extent');
   for(const z of [6.13,6.23])line('openings',x-2.66,z,x+2.66,z,'dark-line',{'data-opening':'shutter'});
   for(let i=-8;i<=8;i++)line('openings',x+i*.29,6.12,x+i*.29,6.24,'small-line');
   wall(side*1.55,5.87,side*1.55,6.36,.35);
   wall(side*7.27,5.89,side*7.27,6.32,.48);
 }
 rect('wash',-1.42,2.14,1.42,6.05,'tile');rect('wash',-1.44,6.06,1.44,7.07,'deck');
 rect('wash',-1.56,7.06,1.56,7.35,'deck');
 line('furniture',-1.56,7.22,1.56,7.22,'small-line');
 door(-.94,6.12,1.36,0,0,-1.36,'Ground entrance');
 window('z',6.11,.48,1.22,.12,'sidelight');
 core(d,0);
 selectable('service-court',[-7.43,-5.87,2.93,2.13],['GROUND COURT'],-2.6,-1.74);
 selectable('garage-w',[-7.3,2.53,-1.49,5.98],['GARAGE WEST'],-4.30,4.10);
 selectable('garage-e',[1.49,2.53,7.30,5.98],['GARAGE EAST'],4.30,4.10);
 selectable('lobby',[-1.45,2.18,1.45,6.03],['LOBBY'],0,4.16);
}
function rooftop(d){
 const {rect,wall,fill,round,line,cir,selectable}=d;
 rect('wash',-7.52,-6.01,7.52,6.01,'tile');
 rect('wash',-6.455,-1.145,-.645,1.945,'',{fill:'url(#ac-lawn)'});
 for(const sign of [-1,1]){wall(sign*7.46,-6.02,sign*7.46,6.02,.28,'retaining');wall(-7.45,sign*5.94,7.45,sign*5.94,.29,'retaining');}
 for(const [x,z,w,d] of [[-3.82,5.4,6.38,.33],[3.66,5.4,6.24,.33],[-5.23,-4.39,3.92,.37]]){
   round('furniture',x,z,w,d,'oak',.03);
   const n=Math.ceil(w/.41);
   for(let i=0;i<n;i++)cir('furniture',x-w/2+(i+.5)*w/n,z,.14,'leaf');
 }
 for(const [x,z,r] of [[-6.8,-.9,.31],[-6.65,2.15,.42],[6.58,.54,.35],[2.34,-3.55,.38]]){
   cir('furniture',x,z,.15,'oak');cir('furniture',x,z,r,'leaf');
   for(let j=0;j<5;j++){const a=j*1.26;cir('furniture',x+Math.cos(a)*r*.53,z+Math.sin(a)*r*.53,r*.45,'accent');}
 }
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){
  const x=-4.04+i*1.01,z=-3.34+j*1.28;
  round('furniture',x,z,.927,1.19,'solar',.015);
  for(let v=1;v<4;v++)line('furniture',x-.463+.232*v,z-.58,x-.463+.232*v,z+.58,'solar-grid');
  for(let v=1;v<6;v++)line('furniture',x-.453,z-.585+.195*v,x+.453,z-.585+.195*v,'solar-grid');
 }
 for(const [x,z,w,h] of [[-3.85,2.85,4.28,2.96],[3.75,2.67,4.42,3.19]]){
   rect('wash',x-w/2,z-h/2,x+w/2,z+h/2,'roofbay');rect('walls',x-w/2,z-h/2,x+w/2,z+h/2,'pergola-over');
   for(const p of [-1,1])for(const q of [-1,1])round('furniture',x+p*(w/2-.09),z+q*(h/2-.09),.13,.13,'wall',0);
 }
 round('furniture',-3.88,2.05,2.32,.64,'cloth',.05);round('furniture',-3.88,3.81,1.84,.64,'cloth',.05);
 round('furniture',-3.85,2.91,.99,.50,'oak',.04);round('furniture',3.78,2.68,2.17,.85,'oak',.064);
 for(const x of [3.17,4.39])for(const z of [1.82,3.54]) round('furniture',x,z,.65,.61,'cloth',.04);
 core(d,4);
 selectable('solar',[-5.00,-4.14,-1.40,-1.49],['SOLAR BANK'],-3.07,-1.71,true);
 selectable('lawn',[-6.44,-1.13,-.68,1.42],['GARDEN LAWN'],-3.62,.32);
 selectable('pergola',[-6.01,1.43,-1.78,4.32],['PERGOLA LOUNGE'],-3.90,4.17,true);
 selectable('roof-dining',[1.56,1.10,5.96,4.29],['TERRACE DINING'],3.75,4.08,true);
}
function margin(d,l){
 const {line,path,poly,text,tag,rect}=d,m='margin';
 // Witness lines attach to the actual nominal 50 × 40 ft shell only.
 for(const x of [-7.60,7.60]){
   line(m,x,-6.14,x,-7.37,'dimrule');
   line(m,x-.105,-7.17,x+.105,-7.36,'dimrule');
 }
 line(m,-7.60,-7.27,7.60,-7.27,'dimrule');
 text(m,0,-7.50,'50′ nominal frontage  /  15.2 m','dim');
 for(const z of [-6.10,6.10]){
   line(m,-7.65,z,-8.69,z,'dimrule');
   line(m,-8.67,z+.10,-8.48,z-.10,'dimrule');
 }
 line(m,-8.575,-6.10,-8.575,6.10,'dimrule');
 text(m,-8.89,0,'40′ nominal depth  /  12.2 m','dim',{transform:`rotate(-90 ${sx(-8.89)} ${sy(0)})`});
 if(l>0&&l<4){
   line(m,7.64,6.10,8.49,6.10,'dimrule');line(m,7.64,7.49,8.49,7.49,'dimrule');line(m,8.37,6.10,8.37,7.49,'dimrule');
   text(m,8.69,6.79,'1.4 m','dim',{transform:`rotate(-90 ${sx(8.69)} ${sy(6.79)})`});
 }
 const facade=l===4?'FRONT   /   TERRACE EDGE':l<0?'FRONT   /   STREET ABOVE':'FRONT   /   STREET';
 text(m,0,8.15,facade,'tick');
 poly(m,[[8.38,-6.11],[8.26,-5.69],[8.50,-5.69]],'arrow');
 line(m,8.38,-5.66,8.38,-5.38,'dimrule');text(m,8.38,-6.29,'N*','tick');
 for(let i=0;i<5;i++)rect(m,-7.60+i,8.60,-6.60+i,8.72,'',{fill:i%2?'#fbf8ef':'#31473a',stroke:'#47574a','stroke-width':.7});
 for(const [x,n] of [[-7.6,'0'],[-6.6,'1'],[-2.6,'5 m']])text(m,x,9.06,n,'micro');
 rect(m,1.30,8.63,1.62,8.76,'wall');text(m,1.81,8.77,'Wall','micro',{'text-anchor':'start'});
 rect(m,3.10,8.63,3.42,8.76,'glass');text(m,3.61,8.77,'Glazing','micro',{'text-anchor':'start'});
 line(m,5.25,8.70,5.57,8.70,'swing');text(m,5.68,8.77,'Door swing','micro',{'text-anchor':'start'});
 text(m,-7.6,9.43,'SCHEMATIC  ·  MODEL FOOTPRINT  ·  NOT FOR CONSTRUCTION','tick',{'text-anchor':'start'});
 text(m,7.50,9.43,'*PLAN ORIENTATION','tick',{'text-anchor':'end'});
}
export function floorPlanDrawing(level=1){
 const l=normalize(level), d=drawing(), q=l<0?'B'+(-l):l===0?'G':l===4?'R':'0'+l;
 if(l<0)basement(d,l);else if(l===0)ground(d);else if(l===4)rooftop(d);else apartment(d,l);
 margin(d,l);
 const title=l<0?'Basement '+(-l):l===0?'Ground floor':l===4?'Roof garden':'Residence '+l;
 const content=`<title>${title} — Aster Court</title><desc>Schematic plan derived from the built 3D model. Select a labeled room for details. Page up is the back of the residence; the street is at the bottom.</desc>${defs}<style>${sty}</style><g class="ac-sheet">
 <rect class="paper" x="7" y="7" width="806" height="706" rx="5"/>
 <rect class="border" x="23" y="22" width="774" height="675"/>
 <text x="63" y="51" class="tick" text-anchor="start">ASTER COURT  /  MODEL DRAWINGS</text>
 <text x="756" y="51" class="tick" text-anchor="end">AC · ${q}</text>
 ${['wash','furniture','walls','openings','select','margin'].map(k=>d.layer[k].join('')).join('')}
 </g>`;
 return {viewBox:VIEW,content,title,rooms:planRooms(l)};
}
export function renderFloorPlan(level=1){
 const p=floorPlanDrawing(level);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${p.viewBox}" class="ac-floorplan" role="group" aria-label="${p.title} floor plan">${p.content}</svg>`;
}
