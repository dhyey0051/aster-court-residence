// Street frontage and roof landscape. Concept model; units are metres.
export function buildFacade(THREE) {
  const T = THREE, root = new T.Group();
  root.name = 'Facade + sky garden';
  const decks = Array.from({length:5}, (_,i) => {
    const g = new T.Group(); g.name = i===4 ? 'Terrace garden' : 'Street frontage '+i;
    g.userData.level = i; root.add(g); return g;
  });
  const lobby = new T.Group(); lobby.name='Ground floor · arrival lounge'; lobby.userData.level=0; decks[0].add(lobby);
  let lobbyDetail=false;
  const geo = {
    box: new T.BoxGeometry(1,1,1),
    tube: new T.CylinderGeometry(.5,.5,1,12),
    ball: new T.SphereGeometry(.5,8,6),
    leaf: new T.IcosahedronGeometry(.5,0),
    pot: new T.CylinderGeometry(.5,.38,1,12)
  };
  let seed=48761;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const vals=Object.create(null);
  function noise(x,y) {
    const h=(i,j)=>{let a=Math.imul(i,374761393)+Math.imul(j,668265263);return ((a=Math.imul(a^(a>>>13),1274126177))^(a>>>16))>>>0;};
    const i=Math.floor(x),j=Math.floor(y);let fx=x-i,fy=y-j;
    fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
    return ((h(i,j)*(1-fx)+h(i+1,j)*fx)*(1-fy)+(h(i,j+1)*(1-fx)+h(i+1,j+1)*fx)*fy)/4294967295;
  }
  // Original repeating microtextures (no remote resources).
  function grain(name,kind){
    const n=128,b=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const s=x/n,t=y/n;
      let v=235+(rand()-.5)*8;
      if(kind==='stone') {
        const band=Math.sin(t*20+1.8*noise(3*s,4*t)+.6*Math.sin(10*s));
        v=231+band*4+10*noise(18*s,10*t)-((rand()>.993)?22:0);
      } else if(kind==='wood'){
        const w=Math.sin(t*140+2.5*noise(4*s,5*t));
        v=218+14*w+12*noise(12*s,36*t);
      } else v=231+(rand()-.5)*19+8*noise(12*s,12*t);
      const k=4*(x+y*n); b[k]=b[k+1]=b[k+2]=v;b[k+3]=255;
    }
    const tx=new T.DataTexture(b,n,n);tx.needsUpdate=true;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter;tx.generateMipmaps=true;tx.colorSpace=T.SRGBColorSpace;tx.name=name;
    return tx;
  }
  const surf=(key,c,r=.65,m=0,ex={})=>(vals[key]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...ex}));
  const lime=surf('limestone',0xe3d1b3,.87,0,{map:grain('Cross-cut limestone','stone')});
  const cream=surf('porcelain',0xddd4c5,.72,0,{map:grain('Natural paving','pave')});
  const slate=surf('plinth',0x5d605b,.77,0,{map:grain('Basalt grain','pave')});
  const dark=surf('metal',0x252a2b,.41,.48), reveal=surf('reveal',0x3c403f,.66,.28);
  const brass=surf('champagne',0xb69766,.36,.62);
  const cedar=surf('oak',0x997653,.72,.02,{map:grain('Timber pore','wood')});
  const bronze=surf('bronze',0x6a5542,.54,.31,{map:grain('Brushed timber garage fronts','wood')});
  const arm=surf('powdercoat',0x515650,.52,.48), chalk=surf('linen',0xe4d9c3,.93), taupe=surf('canvas',0xbbad95,.96), fern=surf('cloth-green',0x78816b,.95);
  const terra=surf('terra',0xab7158,.88), earth=surf('soil',0x443d2d,.98), lawn=surf('roof-lawn',0x6a7950,.98,0,{map:grain('Sedum bed','pave')});
  const foliage=[0x40523c,0x52633b,0x728153,0x8e925f].map((v,i)=>surf('green'+i,v,.88));
  const stem=surf('trunk',0x665143,.95), flower=surf('tiny-flower',0xd3b8a1,.91);
  const glass=surf('glass-balustrade',0xadc2be,.17,.18,{transparent:true,opacity:.23,depthWrite:false,side:T.FrontSide});
  const window=surf('window',0x99b1b3,.21,.22,{transparent:true,opacity:.115,depthWrite:false,side:T.FrontSide});
  const solar=surf('solar-cells',0x263b50,.3,.48);
  const glow=surf('amber-linear',0xffdfa0,.45,.05,{emissive:0xffad52,emissiveIntensity:.3});
  const buckets=new Map(), tmp=new T.Object3D();
  function obj(l,g,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(!(w>0&&h>0&&d>0))return;
    const id=l+':'+g+':'+mat.uuid+':'+lobbyDetail;
    let b=buckets.get(id);if(!b){b={l,g,mat,m:[],lobby:lobbyDetail};buckets.set(id,b);}
    tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();b.m.push(tmp.matrix.clone());
  }
  const box=(l,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>obj(l,'box',m,x,y,z,w,h,d,rx,ry,rz);
  const cyl=(l,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>obj(l,'tube',m,x,y,z,w,h,d,rx,ry,rz);
  function stemLine(l,mat,x1,y1,z1,x2,y2,z2,r){
    const len=Math.hypot(x2-x1,y2-y1,z2-z1), from=new T.Vector3(0,1,0), v=new T.Vector3(x2-x1,y2-y1,z2-z1).normalize(), q=new T.Quaternion().setFromUnitVectors(from,v), ang=new T.Euler().setFromQuaternion(q);
    cyl(l,mat,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,len,r,ang.x,ang.y,ang.z);
  }
  function bush(l,x,y,z,s,accent=false){
    for(let k=0;k<5;k++){
      const a=k*2.399+rand(), p=k?(.16+rand()*.19)*s:0, h=(k?.52+rand()*.21:.85)*s;
      obj(l,'leaf',foliage[(k+Math.floor(rand()*3))%4],x+Math.cos(a)*p,y+h*.48,z+Math.sin(a)*p,s*(.57+rand()*.28),h,s*.7,rand()*.28,a,0);
      if(accent&&k%2===1)obj(l,'ball',flower,x+Math.cos(a)*p,y+h*.85,z+Math.sin(a)*p,s*.11,s*.07,s*.11);
    }
  }
  function planter(l,x,base,z,w,d,tall=.50,green=true){
    box(l,slate,x,base+tall*.47,z,w,tall*.94,d);
    box(l,lime,x,base+tall,z,w+.06,.075,d+.06);
    box(l,earth,x,base+tall+.044,z,w-.11,.015,d-.11);
    if(green){const n=Math.max(1,Math.ceil(w/.56));for(let i=0;i<n;i++)bush(l,x-w*.5+(i+.5)*w/n,base+tall+.05,z,(.48+rand()*.28)*Math.min(1.4,d/.5),i%4===0);}
  }
  function pottree(l,x,base,z,s=1){
    obj(l,'pot',terra,x,base+.21*s,z,.52*s,.42*s,.52*s);
    cyl(l,earth,x,base+.425*s,z,.46*s,.025*s,.46*s);
    cyl(l,stem,x,base+.91*s,z,.08*s,1.0*s,.08*s);
    for(let k=0;k<6;k++) {const a=k*2.399,d=(k? .18:0)*s, yy=base+s*(1.16+rand()*.38), xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d;
      stemLine(l,stem,x,base+.92*s,z,xx,yy,zz,.045*s);
      obj(l,'leaf',foliage[k%4],xx,yy+.22*s,zz,.55*s,.55*s,.53*s,.1,a,0);}
  }
  function seat(l,x,y,z,w=1.35,orient=1){
    box(l,cedar,x,y+.28,z,w,.12,.64);
    box(l,chalk,x,y+.4,z,w-.055,.18,.60);
    box(l,taupe,x,y+.66,z-.275*orient,w,.44,.13,-.11*orient,0,0);
    for(const s of [-1,1]){
      box(l,cedar,x+s*(w*.5-.035),y+.48,z,.07,.12,.68);
      for(const d of [-1,1])box(l,arm,x+s*(w*.48-.025),y+.16,z+d*.25,.055,.29,.055);
    }
    box(l,fern,x+w*.23,y+.60,z-.19*orient,w*.27,.27,.16,-.15*orient,0,-.06);
  }
  const practicals=[];
  function lamp(l,x,y,z,p=0.55,dist=2){
    box(l,dark,x,y,z,.19,.32,.135);
    box(l,glow,x,y-.01,z+.072,.105,.17,.012);
    if(T.PointLight&&p>0){const lgt=new T.PointLight(0xffc785,.04,dist,2);lgt.position.set(x,y,z+.23);lgt.userData.powerAtNight=p;decks[l].add(lgt);practicals.push(lgt);}
  }
  // Ground: two ribbed garage portals frame the deep, lighter pedestrian vestibule.
  for(const sg of [-1,1]){
    const cx=sg*4.37;
    box(0,reveal,cx,1.52,6.107,5.78,3.04,.11);
    box(0,bronze,cx,1.48,6.184,5.32,2.62,.07);
    for(let i=0;i<15;i++) box(0,cedar,cx,.24+i*.174,6.236,5.25,.029,.023);
    box(0,dark,cx,2.83,6.225,5.31,.115,.072);
    for(let j=0;j<3;j++)box(0,glow,cx-1.73+j*1.73,2.89,6.267,.60,.033,.04);
    for(let k=0;k<4;k++)box(0,lime,sg*7.29,.46+k*.80,6.19,.57,.784,.25);
    for(let k=0;k<4;k++)box(0,lime,sg*1.55,.47+k*.80,6.24,.40,.784,.34);
    lamp(0,sg*1.54,1.96,6.45,2.2,3.0);
  }
  // A genuinely recessed entry between the original garage openings. The
  // travertine portal is forward; open sliders are a half metre behind it.
  box(0,slate,0,.041,6.43,2.86,.082,1.28);
  box(0,slate,0,.027,7.16,3.08,.054,.24);
  box(0,glow,0,.036,7.283,2.72,.013,.012);
  for(const sign of [-1,1]){
    box(0,lime,sign*1.317,1.526,6.304,.181,3.029,.180);
    box(0,cedar,sign*1.31,1.475,5.970,.129,2.920,.575);
    box(0,brass,sign*1.230,1.472,6.352,.039,2.884,.037);
    box(0,reveal,sign*1.223,1.463,5.644,.041,2.892,.071);
    box(0,window,sign*1.130,1.471,5.622,.208,2.774,.028);
    box(0,dark,sign*1.010,1.471,5.645,.034,2.812,.057);
    box(0,window,sign*1.137,1.471,5.557,.191,2.693,.028);
    box(0,arm,sign*1.038,1.480,5.547,.031,2.774,.043);
    box(0,brass,sign*1.052,1.243,5.501,.028,.292,.046);
  }
  box(0,lime,0,2.984,6.001,2.816,.153,.811);
  box(0,brass,0,2.899,5.985,2.501,.025,.627);
  box(0,dark,0,2.874,5.569,2.522,.048,.091);
  box(0,brass,0,.029,5.660,2.233,.017,.101);
  for(const z of [5.606,5.647,5.688])box(0,brass,0,.089,z,2.02,.009,.011);
  for(const x of [-.72,0,.72]){
    cyl(0,dark,x,2.868,6.039,.151,.034,.151);
    cyl(0,glow,x,2.849,6.039,.100,.013,.100);
  }
  box(0,lime,0,3.26,6.25,15.1,.54,.3);

  // The arrival lounge has its own model geometry and warm material layers,
  // not a picture pasted over the aperture. Furniture stays clear of the walk.
  lobbyDetail=true;
  const ivory=surf('honed ivory',0xddd1bd,.79,0,{map:grain('Honed ivory','stone')});
  const smoked=surf('smoked oak ground',0x6e5444,.78,0,{map:cedar.map});
  const coolArt=surf('lobby art shadow',0x536359), greenArt=surf('lobby art moss',0x8f9b70);
  const tanArt=surf('lobby art sand',0xbb976b), ochreArt=surf('lobby art flax',0xb8a37c);
  const honey=surf('interior opal',0xffdec1,.52,0,{emissive:0xffb56e,emissiveIntensity:.87});
  const stoneTones=[ivory,cream,lime];
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    const z=5.525-(i+.5)*.66,x=-1.61+(j+.5)*.806;
    box(0,stoneTones[(i*(j+3)+j)%stoneTones.length],x,.018,z,.795,.036,.653);
  }
  for(const sign of [-1,1]){
    box(0,smoked,sign*1.575,1.45,3.548,.063,2.90,3.88);
    box(0,brass,sign*1.532,.103,3.53,.017,.041,3.80);
    box(0,ivory,sign*1.525,2.49,3.48,.051,.367,3.80);
    box(0,honey,sign*1.494,2.291,3.48,.020,.014,3.67);
    for(let j=0;j<25;j++){
      box(0,cedar,sign*1.529,1.30,5.11-j*.132,.035,2.30,.054);
    }
  }
  // Glowing side-washed ceiling and low brass trim lead from the lobby to lift.
  box(0,smoked,0,2.876,3.733,3.204,.082,3.77);
  for(let i=0;i<18;i++)box(0,cedar,0,2.814,5.53-i*.211,3.09,.051,.077);
  for(const z of [4.95,3.29,1.91]){
    cyl(0,arm,-.66,2.773,z,.284,.041,.284);
    cyl(0,arm,-.66,2.653,z,.019,.211,.019);
    obj(0,'ball',honey,-.66,2.561,z,.245,.18,.245);
    const p=new T.PointLight(0xffd6ac,4.1,5.9,2);p.position.set(-.66,2.43,z);
    p.userData.lobbyAmbient=true;lobby.add(p);
  }
  // Low seating, a branch-like planter silhouette and fluted console are
  // deliberately outside the camera/walking envelope x=-.8...+.8.
  const bx=-1.214,bz=3.79;
  box(0,smoked,bx,.255,bz,.53,.16,1.36);
  box(0,chalk,bx,.404,bz,.487,.168,1.31);
  box(0,taupe,bx-.232,.549,bz,.121,.26,1.27);
  box(0,fern,bx-.137,.547,bz+.353,.17,.235,.35,0,-.1,.16);
  for(const az of [bz-.49,bz+.49])box(0,arm,bx,.110,az,.427,.20,.061);
  pottree(0,1.278,.034,4.943,.701);
  box(0,slate,1.259,.485,2.836,.450,.88,.843);
  box(0,ivory,1.266,.939,2.835,.476,.055,.872);
  for(let j=0;j<10;j++)box(0,cedar,1.025,.469,2.452+j*.085,.031,.770,.026);
  cyl(0,terra,1.26,1.005,2.61,.168,.123,.168);
  cyl(0,stem,1.26,1.176,2.61,.02,.254,.02,-.15,0,.11);
  obj(0,'leaf',foliage[2],1.26,1.299,2.61,.20,.23,.18);
  box(0,slate,1.27,.983,3.039,.272,.039,.157);
  box(0,chalk,1.251,1.008,3.039,.209,.014,.128,0,.13);
  // Original layered bronze artwork faces the entry off to its left. The
  // gap to the right leads naturally into the existing lift and stair hall.
  box(0,ivory,-1.106,1.451,1.522,1.046,2.833,.061);
  box(0,brass,-1.105,1.578,1.571,.859,1.184,.033);
  box(0,coolArt,-1.105,1.579,1.594,.797,1.124,.018);
  for(const [ox,oy,w,h,a,m] of [[-.19,-.11,.26,.36,-.11,greenArt],[.06,.10,.22,.59,.17,tanArt],[.17,-.29,.215,.28,-.33,ochreArt],[-.10,.269,.23,.265,.13,taupe]])
    box(0,m,-1.105+ox,1.578+oy,1.613,w,h,.013,0,0,a);
  box(0,ivory,-1.108,.954,1.659,.962,.064,.291);
  box(0,smoked,-1.109,.511,1.620,.886,.832,.163);
  for(let i=0;i<14;i++)box(0,cedar,-1.514+i*.062,.487,1.713,.023,.77,.013);
  obj(0,'pot',terra,-.908,1.038,1.673,.157,.136,.157);
  obj(0,'leaf',foliage[2],-.908,1.15,1.671,.235,.24,.239);
  // Continue the finish into the circulation landing; the shallow fin
  // screen on the left breaks the rear sightline without closing the right exit.
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)
    box(0,stoneTones[(i+2*j)%stoneTones.length],-1.61+(j+.5)*.806,.014,.89-(i+.5)*.50,.795,.028,.490);
  for(let j=0;j<8;j++)for(let i=0;i<2;i++)
    box(0,stoneTones[(j+2*i)%stoneTones.length],1.62+(j+.5)*.40,.013,.20-i*.551,.392,.026,.539);
  box(0,smoked,-.663,.160,.353,1.82,.314,.225);
  box(0,ivory,-.663,.325,.353,1.835,.028,.237);
  for(let j=0;j<18;j++)
    box(0,cedar,-1.505+j*.100,1.517,.353,.036,2.360,.115,0,-.19);
  box(0,brass,-.65,2.708,.355,1.84,.039,.151);
  box(0,dark,-.65,1.667,.433,1.82,.019,.023);
  lobbyDetail=false;
  // Upper gallery balconies: slim glass returns, planter endcaps and sliding screens.
  for(let f=1;f<=3;f++){
    const base=f*3.66;
    box(f,dark,0,base-.12,7.54,15.28,.25,.115);
    box(f,brass,0,base-.16,7.604,15.13,.018,.014);
    for(const s of [-1,1]){
      box(f,dark,s*7.58,base-.11,6.8,.12,.24,1.56);
      box(f,lime,s*7.46,base+1.64,6.18,.29,3.28,.46);
      box(f,glass,s*7.51,base+.62,6.83,.027,.96,1.34);
      box(f,arm,s*7.51,base+1.13,6.83,.048,.05,1.42);
    }
    for(let j=0;j<10;j++){
      const px=-7.48+(j+.5)*1.495;
      box(f,glass,px,base+.615,7.47,1.477,.98,.031);
      box(f,arm,px-.742,base+.58,7.46,.035,1.12,.046);
    }
    box(f,arm,0,base+1.13,7.465,15.04,.05,.05);
    box(f,arm,0,base+.119,7.47,15.04,.05,.046);
    for(let j=0;j<8;j++){
      const x=-7.36+(j+.5)*1.84;
      if(j!==3&&j!==4)box(f,window,x,base+1.50,6.075,1.79,2.86,.04);
      if(j!==4)box(f,dark,x-.91,base+1.51,6.125,.052,2.95,.086);
      if(j%2===0&&j!==4)box(f,brass,x+.75,base+1.12,6.154,.019,.23,.042);
    }
    // The center pair is a real open slider. Its leaf parks behind the left
    // sidelight, preserving the repeated glazing rhythm when viewed outdoors.
    for(const sign of [-1,1]){
      box(f,window,sign*1.387,base+1.51,6.075,.82,2.844,.04);
      box(f,dark,sign*.958,base+1.485,6.105,.064,2.90,.104);
      box(f,dark,sign*4.19,base+.06,6.12,6.46,.095,.095);
    }
    box(f,window,-1.404,base+1.49,5.974,.796,2.75,.032);
    for(const x of [-1.818,-.990])box(f,arm,x,base+1.49,5.974,.033,2.83,.056);
    for(const y of [base+.078,base+2.905])box(f,arm,-1.404,y,5.974,.861,.043,.056);
    box(f,brass,-1.041,base+1.14,5.928,.024,.23,.048);
    box(f,arm,0,base+.015,6.10,1.856,.025,.167);
    for(const z of [6.059,6.131]) box(f,brass,0,base+.028,z,1.85,.004,.009);
    box(f,dark,0,base+2.97,6.12,15.04,.09,.096);
    for(let j=0;j<4;j++)box(f,reveal,0,base+3.04+j*.105,6.19,15.00,.062,.13);
    const scr=f===2?-5.68:4.08;
    for(let i=0;i<16;i++)box(f,cedar,scr+i*.096,base+1.53,6.238,.043,2.79,.11,0,.22,0);
    box(f,glow,0,base+3.31,6.33,14.50,.026,.034);
    planter(f,-6.57,base+.015,7.03,1.22,.54,.37);
    planter(f,6.52,base+.015,7.03,1.48,.55,.37);
    seat(f,f%2===1?-3.31:3.35,base,6.67,.76);
    cyl(f,brass,f%2===1?-2.43:2.46,base+.425,6.72,.40,.045,.40);
    cyl(f,arm,f%2===1?-2.43:2.46,base+.206,6.72,.045,.41,.045);
    lamp(f,f%2===1?5.68:-5.96,base+1.87,6.2,0);
  }
  // Roof designed as distinct outdoor rooms, not one empty plane.
  const roof=14.64,L=4;
  box(L,cream,0,roof+.036,.0,15.06,.07,12.02);
  box(L,dark,0,roof-.09,6.15,15.30,.25,.17);
  for(let i=-6;i<=6;i++)box(L,slate,i*1.12,roof+.073,0,.011,.005,11.92);
  for(let i=-5;i<=5;i++)box(L,slate,0,roof+.074,i*1.08,14.98,.005,.011);
  box(L,lawn,-3.55,roof+.102,.40,5.81,.065,3.09);
  for(let i=0;i<7;i++)box(L,cream,-.05,roof+.118,-3.3+i*1.1,1.29,.095,.81);
  // Stone parapets and shallow planter curb front/rear/sides.
  for(const s of [-1,1]){
    box(L,lime,s*7.46,roof+.37,0,.28,.74,12.04);
    box(L,lime,0,roof+.37,s*5.94,14.91,.74,.29);
    box(L,slate,s*7.46,roof+.755,0,.32,.045,12.06);
    box(L,slate,0,roof+.755,s*5.94,15.0,.045,.32);
  }
  planter(L,-3.82,roof+.07,5.4,6.38,.68,.33);planter(L,3.66,roof+.07,5.40,6.24,.69,.33);
  planter(L,-5.23,roof+.07,-4.39,3.92,.64,.37);
  for(const p of [[-6.8,-.9,.91],[-6.65,2.15,1.23],[6.58,.54,1.05],[2.34,-3.55,1.15]])pottree(L,p[0],roof+.12,p[1],p[2]);
  function pergola(x,z,w,d){
    const y=roof+.14;
    box(L,cedar,x,y+.035,z,w,.07,d);
    for(let i=0;i<Math.floor(w/.16);i++)box(L,bronze,x-w/2+.10+i*.16,y+.073,z,.014,.005,d-.06);
    for(const sx of [-1,1])for(const sz of [-1,1])box(L,bronze,x+sx*(w*.5-.09),y+1.24,z+sz*(d*.5-.09),.13,2.48,.13);
    for(const sz of [-1,1])box(L,bronze,x,y+2.49,z+sz*(d*.5-.07),w+.11,.17,.16);
    for(const sx of [-1,1])box(L,bronze,x+sx*(w*.5-.07),y+2.50,z,.16,.15,d+.06);
    const n=Math.ceil(w/.26);
    for(let k=0;k<n;k++)box(L,cedar,x-w/2+(k+.5)*w/n,y+2.62,z,.115,.14,d+.2,0,0,.1);
    box(L,glow,x,y+2.38,z-d*.5+.08,w-.25,.025,.075);
  }
  pergola(-3.85,2.85,4.28,2.96);pergola(3.75,2.67,4.42,3.19);
  seat(L,-3.88,roof+.22,2.05,2.32);seat(L,-3.88,roof+.22,3.81,1.84,-1);
  box(L,slate,-3.85,roof+.48,2.91,.99,.16,.50);box(L,arm,-3.85,roof+.32,2.91,.53,.27,.29);
  box(L,lime,3.78,roof+.91,2.68,2.17,.13,.85);box(L,bronze,3.78,roof+.52,2.68,1.52,.70,.48);
  for(const sg of [-1,1])for(const p of [-.61,.61])seat(L,3.78+p,roof+.22,2.68+sg*.86,.65,-sg);
  // Compact solar bank in the rear left; right rear stays clear for circulation core.
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=-4.04+i*1.01,z=-3.34+j*1.28;
    box(L,arm,x,roof+.56,z,.98,.095,1.25,-.18);
    box(L,solar,x,roof+.612,z,.927,.032,1.19,-.18);
    for(let a=1;a<4;a++)box(L,arm,x-.464+a*.232,roof+.630,z,.009,.007,1.17,-.18);
    for(let a=1;a<6;a++){const off=-.58+a*.192;box(L,arm,x,roof+.629+Math.sin(.18)*off,z+off*Math.cos(.18),.925,.008,.009);}
    for(const sg of [-1,1])box(L,arm,x+sg*.28,roof+.28,z,.044,.42,.043);
  }
  for(const b of buckets.values()){
    const mesh=new T.InstancedMesh(geo[b.g],b.mat,b.m.length);
    mesh.name=(b.mat.name||Object.keys(vals).find(k=>vals[k]===b.mat))+' '+b.g;
    b.m.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;
    mesh.castShadow=!b.mat.transparent&&b.g!=='leaf';mesh.receiveShadow=!b.mat.transparent;
    if(b.mat.transparent)mesh.renderOrder=b.mat===glass?3:2;
    if(mesh.computeBoundingSphere)mesh.computeBoundingSphere();(b.lobby?lobby:decks[b.l]).add(mesh);
  }
  root.userData.levels=decks;
  root.userData.groundLobby=lobby;
  root.userData.lobbyDoor=true;
  root.userData.lobbyDoorBounds={ xMin:-.91,xMax:.91,zMin:5.45,zMax:6.48,yMin:.096,yMax:2.849 };
  root.userData.lobbyShot={ position:[0,1.56,5.03],target:[-.27,1.22,1.85],fov:63 };
  root.userData.balconyDoor=true;
  root.userData.balconyDoorBounds={ xMin:-.925,xMax:.925,zMin:5.95,zMax:6.225, clearBottom:.031, clearTop:2.925, floorLevels:[1,2,3] };
  root.userData.setNight=(v)=>{v=Math.max(0,Math.min(1,Number(v)||0));glow.emissiveIntensity=.20+2.65*v; practicals.forEach(l=>{l.intensity=.015+v*l.userData.powerAtNight;});};
  root.userData.setNight(0);
  return root;
}

