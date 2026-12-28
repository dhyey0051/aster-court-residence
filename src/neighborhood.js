/* Residential context for the balcony and orbit views. All dimensions are metres.
   Generated from original parametric geometry; no network or asset dependencies. */
export function buildNeighborhood(T) {
  const district = new T.Group(); district.name = 'Residential district';
  const std = (color, roughness=.87, metalness=0, opts={}) =>
    new T.MeshStandardMaterial({color,roughness,metalness,...opts});
  const tinted=std(0xffffff);
  // Small deterministic procedural maps, no network load and no change to meshes,
  // silhouettes, placement or the already approved colors. Keep the maps pale:
  // base colors and real shadow recesses still provide most of the contrast.
  const texHash=(x,y,seed)=>{
    let v=Math.imul((x+37+seed)^0x35a4b,2246822519)^Math.imul((y+119)^seed,3266489917);
    v=Math.imul(v^(v>>>13),668265263);
    return ((v^(v>>>16))>>>0)/4294967295;
  };
  function finishTexture(kind){
    const size=96,rgba=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      let v=255-10*texHash(x,y,12);
      if(kind==='asphalt'){
        const fleck=texHash(x,y,33),coarse=texHash(x>>2,y>>2,88);
        v=248+8*(fleck-.5)+7*(coarse-.5)-(fleck<.13?12:0);
      } else if(kind==='stone'){
        const band=Math.floor(y/24), running=(x+(band%2)*24)%48;
        const slab=texHash(Math.floor((x+(band%2)*24)/48),band,120);
        v=244+6*(slab-.5)-(running===0||y%24===0?19:0)-9*texHash(x+Math.sin(y/4)*8|0,y>>1,57);
      } else if(kind==='roof'){
        const seam=y%8===0, plank=texHash(x>>3,y>>3,29);
        v=249+6*(plank-.5)-(seam?15:0)-6*texHash(x,y,4);
      } else if(kind==='concrete'){
        v=250-10*texHash(x,y,54)-(texHash(x,y,90)>.96?8:0);
      } else {
        v-=5*texHash(x>>2,y>>2,23);
      }
      const k=(y*size+x)*4;
      rgba[k]=Math.max(0,Math.min(255,Math.round(v)));
      rgba[k+1]=rgba[k];rgba[k+2]=rgba[k];rgba[k+3]=255;
    }
    let image;
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
      const ctx=canvas.getContext('2d');
      if(ctx){const data=ctx.createImageData(size,size);data.data.set(rgba);ctx.putImageData(data,0,0);image=new T.CanvasTexture(canvas);}
    }
    if(!image)image=new T.DataTexture(rgba,size,size,T.RGBAFormat);
    image.colorSpace=T.SRGBColorSpace;image.wrapS=image.wrapT=T.RepeatWrapping;
    image.magFilter=T.LinearFilter;image.minFilter=T.LinearMipmapLinearFilter;image.generateMipmaps=true;
    image.anisotropy=2;image.needsUpdate=true;image.name='Residence finish · '+kind;
    return image;
  }
  const surf={
    asphalt:std(0xffffff,.95,0,{map:finishTexture('asphalt')}),
    concrete:std(0xffffff,.90,0,{map:finishTexture('concrete')}),
    plaster:std(0xffffff,.89,0,{map:finishTexture('plaster')}),
    stone:std(0xffffff,.82,0,{map:finishTexture('stone')}),
    roof:std(0xffffff,.82,0,{map:finishTexture('roof')})
  };
  const steel=std(0x526368,.56,.38), dark=std(0x28373a,.66,.26);
  const glass=std(0x49676c,.29,.40), rubber=std(0x292c2c), silver=std(0xacae9e,.4,.58);
  const warm=std(0x617374,.36,.25,{emissive:0xffcf87,emissiveIntensity:0});
  const warm2=std(0x657c7a,.37,.25,{emissive:0xffb16b,emissiveIntensity:0});
  const lamp=std(0xffe8bc,.65,.08,{emissive:0xffcf83,emissiveIntensity:0});
  const head=std(0xf0eacd,.46,.2,{emissive:0xffeac4,emissiveIntensity:0});
  const gBox = new T.BoxGeometry(1,1,1), gPole=new T.CylinderGeometry(1,1,1,10);
  const gTrunk=new T.CylinderGeometry(.68,1,1,8);
  const gIco=new T.IcosahedronGeometry(1,1), gLeaf=new T.DodecahedronGeometry(1,0);
  const gSphere=new T.SphereGeometry(1,10,7);
  const buckets = new Map(), tmp=new T.Object3D(), up=new T.Vector3(0,1,0);
  const calibratedUv=new Map();
  let carParts=null;
  function place(g,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,c=null,q=null) {
    if (!Number.isFinite(x+y+z+sx+sy+sz)||Math.min(sx,sy,sz)<=0) return;
    let key=g.uuid+m.uuid;
    tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz); if(q) tmp.quaternion.copy(q);
    tmp.scale.set(sx,sy,sz); tmp.updateMatrix();
    if(carParts){carParts.push({g,m,matrix:tmp.matrix.clone(),col:c});return;}
    if(!buckets.has(key)) buckets.set(key,{g,m,arr:[]});
    buckets.get(key).arr.push([tmp.matrix.clone(),c]);
  }
  const box=(x,y,z,w,h,d,color,ry=0)=>place(gBox,tinted,x,y,z,w,h,d,0,ry,0,color);
  const matbox=(x,y,z,w,h,d,m,ry=0)=>place(gBox,m,x,y,z,w,h,d,0,ry);
  function pavedBox(x,y,z,w,h,d,m,color){
    // Physical road dimensions determine tiling so the aggregate cannot stretch
    // into artificial longitudinal lines across a 164-metre road.
    const key=w+'/'+d;
    if(!calibratedUv.has(key)){
      const geo=gBox.clone(), uv=geo.attributes.uv, n=geo.attributes.normal;
      for(let i=0;i<uv.count;i++){
        const horizontal=Math.abs(n.getY(i))>.5,side=Math.abs(n.getX(i))>.5;
        uv.setXY(i,uv.getX(i)*(side?d:w)*.64,uv.getY(i)*(horizontal?d:Math.max(.2,h))*.64);
      }
      calibratedUv.set(key,geo);
    }
    place(calibratedUv.get(key),m,x,y,z,w,h,d,0,0,0,color);
  }
  const rod=(a,b,r,col,geom=gPole)=>{
    const va=new T.Vector3(...a),vb=new T.Vector3(...b),dir=vb.sub(va);
    const len=dir.length(), q=new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    place(geom,tinted,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,0,0,0,col,q);
  };
  let seed=240891; const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const pick=(a)=>a[Math.floor(rand()*a.length)], range=(a,b)=>a+(b-a)*rand();
  const stone=0xbab5a2, pave=0xb9b7a9, lawn=0x7d875d, ash=0x555453, ivory=0xe1d9c7;
  const axialRoad=(x,z,w,d)=>{
    pavedBox(x,-.16,z,w,.25,d,surf.asphalt,ash);
  };
  // The hero plot has no ground disc through its basement or cutaway.
  box(0,-.36,56,180,.38,96,0x99977d);
  box(0,-.36,-51,180,.38,86,0x99977d);
  box(-49.2,-.36,0,81.6,.38,16,0x99977d);
  box(49.2,-.36,0,81.6,.38,16,0x99977d);
  // Match near paving grade under the far fog; the site boundary is no longer a blue wall.
  box(0,-.361,177,522,.38,146,0x99977d);
  box(0,-.361,-177,522,.38,166,0x99977d);
  box(-175.5,-.361,5,171,.38,198,0x99977d);
  box(175.5,-.361,5,171,.38,198,0x99977d);
  axialRoad(0,15.1,164,8.4); axialRoad(0,-24,164,6.8); axialRoad(0,49.1,164,6.8);
  axialRoad(39,0,7.8,158); axialRoad(-42,1,7.8,158);
  function walk(x,z,w,d) { pavedBox(x,.014,z,w,.13,d,surf.concrete,pave); }
  function curb(x,z,w,d) { box(x,.078,z,w,.16,d,0xcac5b5); }
  // Lengthwise joints and curb pieces interrupt the road only at actual crossings.
  for(const z of [10.3,20.0,45.2,53.0,-27.95,-20.05]) {
    const s=(z===10.3||z===45.2||z===-27.95)?-1:1;
    for(const [lo,hi] of [[-82,-46.0],[-38,35.0],[43.1,82]]){
      walk((lo+hi)/2,z+s*.40,hi-lo,1.68); curb((lo+hi)/2,z-s*.38,hi-lo,.20);
      for(let x=lo+1.8;x<hi;x+=2.5) box(x,.085,z+s*.4,.019,.008,1.58,0x98998a);
    }
  }
  // Branch sidewalks reconnect at the marked crossings and the back-street blocks.
  for(const sideX of [-42,39]) for(const offset of [-4.78,4.78]){
    const x=sideX+offset;
    for(const [lo,hi] of [[-75,-30],[-18,8.8],[21.15,43.9],[54.3,75]]) {
      walk(x,(lo+hi)/2,1.52,hi-lo);
      curb(x-Math.sign(offset)*.74,(lo+hi)/2,.19,hi-lo);
    }
  }
  for(const [lo,hi] of [[-81,-46],[-37,34],[44,81]])for(const z of [11.04,19.15]){
    box((lo+hi)/2,-.019,z,hi-lo,.018,.13,0x79786e);
    for(let x=lo+2.5;x<hi-2;x+=10.8) {
      box(x,-.010,z,.39,.018,.18,0x535955);
      for(let sl=0;sl<3;sl++)box(x-.115+sl*.107,.000,z,.019,.004,.135,0x85877a);
    }
  }
  for(let x=-77;x<=78;x+=6){
    if(Math.abs(x-39)<7||Math.abs(x+42)<7) continue;
    box(x,-.022,15.1,1.45,.017,.075,0xcac6a9);
  }
  for(const cx of [-36.6,33.8]){
    for(let k=0;k<7;k++) box(cx,-.017,11.95+k*1.0,1.5,.019,.36,0xcec9b8);
  }
  function hedge(x,z,w,d,h=.65,col=0x56694a) {
    box(x,.10+h/2,z,w,h,d,col);
    for(let k=0;k<Math.min(8,Math.ceil(w/1.7));k++){
      const px=x-w*.47+w*.94*(k+.5)/Math.max(1,Math.min(8,Math.ceil(w/1.7)));
      place(gIco,tinted,px,.13+h,z,w/Math.max(1,Math.min(8,Math.ceil(w/1.7)))*.53,.20,d*.58,.1,range(0,3),0,0x657650);
    }
  }
  function plume(x,y,z,r,shade){
    place(gIco,tinted,x,y,z,r*1.08,r*.80,r*.94,0,range(0,5),.2,shade);
  }
  const leafMids=[0x627c55,0x617c4d,0x4e7155,0x778754], leafLights=[0x789262,0x7f945e,0x708962,0x89985d];
  function tree(x,z,h,v=0) {
    const r=h*.21, crown=h*.71; 
    rod([x,.13,z],[x+.07,crown,z-.15],h*.023,0x685849,gTrunk);
    for(let i=0;i<5;i++){
      const a=i*2.4+(v%3)*.42,dx=Math.cos(a)*(r*.72),dz=Math.sin(a)*r*.64,cy=crown+.40*Math.sin(i*2+v);
      rod([x,h*.4+(.11*i),z],[x+dx,cy,z+dz],h*.012,0x665746,gTrunk);
      plume(x+dx,cy,z+dz,r*(i%2?.87:1.04),leafMids[(v+i%2)%4]);
      plume(x+dx*.88,cy+r*.37,z+dz*.9,r*.80,leafLights[v%4]);
    }
    plume(x+.1,crown+r*.69,z,r*.91,leafLights[(v+1)%4]);
  }
  function lawnPlot(x,z,w,d) {
    box(x,-.05,z,w,.18,d,lawn);
  }
  const wallTones=[0xcbbda5,0xdccdb9,0xdad4c4,0xb1b3a6,0xbbb19f,0xcaa995];
  // Near-street homes have real front wall recesses and alternating articulated massing.
  const trimTones=[0xd8ccba,0xcabca6,0xc4c4b8,0xc4b298];
  function home(x,z,w,d,floors,palette,style,front=-1,detail=1) {
    const floor=2.95,base=.25,h=floors*floor, fZ=z+front*d/2;
    const face=wallTones[palette%wallTones.length],trim=trimTones[style%4];
    const timber=[0x795740,0x8c6349,0x746451,0x9c8061][style%4];
    const canopy=0x55574b, plinth=0x858577, reveal=0x807769;
    lawnPlot(x,z,w+3.3,d+5.1);
    const coreDepth=d-1.32, fInset=style===2?.55:.26;
    box(x,base+h/2,z-front*.66,w,h,coreDepth,face);
    box(x,base+.13,z,w+.21,.26,d+.23,plinth);
    const cols=Math.max(2,Math.min(5,Math.round(w/2.9))),bay=w/cols;
    const doorC=style%2===0?0:cols-1;
    // Uneven bays share the same interior datum, but their faces step outward or recess.
    const closeFinish=detail&&Math.abs(x)<31;
    function band(x1,x2,y1,y2,depth,frontZ,c,accent){
      if(x2-x1<.025||y2-y1<.025)return;
      place(gBox,closeFinish?(accent?surf.stone:surf.plaster):tinted,(x1+x2)/2,(y1+y2)/2,frontZ-front*depth/2,x2-x1,y2-y1,depth,0,0,0,c);
    }
    for(let l=0;l<floors;l++) for(let c=0;c<cols;c++){
      const lof=x-w/2+c*bay,hif=lof+bay,wx=(lof+hif)/2;
      const y0=base+l*floor,y1=y0+floor;
      const door=c===doorC&&l===0, loggia=l>0&&detail&&(style===2?c===cols-2:(c+style)%3===0);
      const projection=(style===2&&c===cols-1)?.29:(style===3&&c===0)?.15:-fInset;
      const frontZ=fZ+front*projection, depth=1.34+projection;
      const aperture = Math.min(door?1.34:loggia?2.6:1.87, bay*(loggia?.83:.69));
      const openLo=door?y0:y0+(loggia?.16:.81), openHi=y0+(door?2.25:loggia?2.53:2.34), wy=(openLo+openHi)/2,wh=openHi-openLo;
      const left=wx-aperture/2,right=wx+aperture/2;
      const isClad=style===2&&c===cols-1,groupColor=isClad?trim:face;
      band(lof,left,y0,y1,depth,frontZ,groupColor,isClad);band(right,hif,y0,y1,depth,frontZ,groupColor,isClad);
      band(left,right,y0,openLo,depth,frontZ,groupColor,isClad);band(left,right,openHi,y1,depth,frontZ,groupColor,isClad);
      // Full-depth lintel, painted jambs, sills and actual shadow line before the glazing plane.
      const sill=loggia?.72:.21;
      box(wx,door?y0+.035:openLo-.04,frontZ+front*(sill-.18),aperture+.19,.08,sill+.17,trim);
      if(detail||!door){
        for(const dx of [-1,1])box(wx+dx*(aperture*.5+.03),wy,frontZ-front*.13,.065,wh,.33,reveal);
        box(wx,openHi-.015,frontZ-front*.15,aperture,.036,.32,reveal);
      }
      const recess=loggia?.99:(door?.74:.51);
      const glassZ=frontZ-front*recess;
      matbox(wx,wy,glassZ,aperture+.015,wh+.015,.13,dark);
      const m=(c+2*l+style)%4===0?warm2:(c+l+style)%3===0?warm:glass;
      if(door){
        box(wx-.17,wy,glassZ+front*.095,aperture*.69,wh*.93,.11,timber);
        matbox(wx+aperture*.375,wy+.035,glassZ+front*.095,aperture*.22,wh*.88,.07,style%2?warm2:glass);
        box(wx+.12,wy+.01,glassZ+front*.19,.022,.27,.031,0xb89d6b);
        if(detail){
          const canopyZ=frontZ+front*.58;
          box(wx,openHi+.13,canopyZ,aperture+.85,.145,1.34,timber);
          for(const a of [-1,1])box(wx+a*(aperture/2+.32),openHi*.5,canopyZ+front*.39,.082,openHi,.082,canopy);
          matbox(wx,openHi+.039,canopyZ+front*.25,.84,.022,.045,lamp);
          box(wx,.106,frontZ+front*.51,aperture+.43,.21,1.32,trim);
          box(wx,.041,frontZ+front*1.24,aperture+.63,.081,.64,plinth);
        }
      } else {
        matbox(wx,wy,glassZ+front*.082,aperture-.105,wh-.105,.05,m);
        if(detail||cols<=3){
          box(wx,wy,glassZ+front*.117,.042,wh-.045,.046,trim);
          if((style+c+l)%3===0)box(wx,wy-.06,glassZ+front*.117,aperture-.061,.031,.044,trim);
        }
        if(loggia){
          const deckZ=frontZ+front*.41;
          box(wx,y0+.01,deckZ,aperture+.30,.145,1.09,trim);
          for(const k of [-1,1])box(wx+k*(aperture*.5-.04),y0+.62,deckZ+front*.55,.065,1.03,.063,canopy);
          box(wx,y0+1.12,deckZ+front*.55,aperture,.05,.065,canopy);
          box(wx,y0+.70,deckZ+front*.55,aperture-.083,.73,.052,0x767b69);
          box(wx,y0+.68,deckZ+front*.58,aperture-.087,.048,.030,trim);
          box(wx+aperture*.24,y0+.23,deckZ,.55,.30,.34,timber);
          place(gLeaf,tinted,wx+aperture*.24,y0+.52,deckZ,.30,.28,.19,.11,.28,0,0x6d805a);
        } else if(detail&&(style===1||style===3)&&(l+c)%3!==1){
          // Operable-looking wood shutters or a projecting awning, not decals.
          if(style===1){for(const k of [-1,1]){
            const sx=wx+k*(aperture*.5+.12);
            box(sx,wy,frontZ+front*.023,.22,wh+.08,.048,timber);
            for(let py=wy-wh*.43;py<wy+wh*.44;py+=.139)box(sx,py,frontZ+front*.057,.193,.022,.035,canopy);
          }} else {
            box(wx,openHi+.10,frontZ+front*.25,aperture+.33,.055,.79,canopy);
            box(wx,openHi+.062,frontZ+front*.64,aperture+.33,.073,.032,timber);
          }
        }
      }
    }
    // Side elevations remain restrained and contain a credible stair/light slot.
    for(const side of [-1,1]) for(let l=0;l<floors;l++){
      const xx=x+side*(w*.5+.043),yy=base+1.45+l*floor;
      for(const [b,win] of [[-.24,1.16],[.12,.64]]) {
        const zz=z+b*d;
        matbox(xx,yy,zz,.095,1.19,win+.16,dark);
        matbox(xx+side*.064,yy,zz,.070,1.04,win,pick([warm,glass,glass]));
        box(xx+side*.14,yy-.58,zz,.21,.065,win+.22,trim);
      }
    }
    // Roofs alternate between a low pitched seam roof, a stepped rooftop room, and a parapet.
    const ry=base+h;
    box(x,ry+.049,z,w+.28,.128,d+.29,trim);
    if(style===1||style===3) {
      const slope=.26,over=.27, roofY=ry+.23, plane=(d/2+over)/Math.cos(slope);
      const roofColor=style===1?0x71695e:0x646963;
      for(const sign of [-1,1]) {
        place(gBox,closeFinish?surf.roof:tinted,x,roofY+Math.sin(slope)*plane/2,z+sign*(d/2+over)/2,w+.41,.125,plane,sign*slope,0,0,roofColor);
        for(let k=0;k<(detail?6:3);k++){
          const sx=x+w*(k+.5)/(detail?6:3)-w/2;
          place(gBox,tinted,sx,roofY+Math.sin(slope)*plane*.51+.086,z+sign*(d/2+over)/2,.026,.035,plane,sign*slope,0,0,0x534f4a);
        }
      }
      const peak=roofY+Math.sin(slope)*plane;
      box(x,peak+.005,z,w+.47,.075,.115,0x4d524b);
      if(detail){
        place(roofEnd,tinted,x-w*.497,roofY,z,d/2+over,peak-roofY,.116,0,Math.PI/2,0,face);
        place(roofEnd,tinted,x+w*.497,roofY,z,d/2+over,peak-roofY,.116,0,Math.PI/2,0,face);
        box(x+w*.19,peak-.13,z-front*d*.16,.72,1.52,.64,trim);
        box(x+w*.19,peak+.68,z-front*d*.16,.85,.11,.77,canopy);
      }
    } else {
      const rTrim=style===2?0xd7c9b1:trim;
      box(x,ry+.26,z+front*(d/2-.04),w+.19,.38,.18,rTrim);
      for(const side of [-1,1])box(x+side*(w/2+.01),ry+.26,z,.15,.38,d+.06,rTrim);
      box(x-w*.18,ry+.71,z-front*d*.20,w*.43,1.38,d*.39,face);
      box(x-w*.18,ry+1.42,z-front*d*.20,w*.47,.14,d*.43,trim);
      if(detail){
        box(x+w*.19,ry+.36,z+front*.19,w*.24,.38,.51,timber);
        for(let j=0;j<4;j++)place(gLeaf,tinted,x+w*.19+(j-1.5)*w*.056,ry+.56,z+front*.19,.38,.25,.24,.08,.53,0,0x687c52);
      }
    }
    if(!detail)return;
    // Small address walls, vehicle court, pedestrian opening, meter and inset planter.
    const doorX=x-w/2+(doorC+.5)*bay, gateZ=fZ+front*2.55;
    box(doorX,.059,fZ+front*1.79,1.48,.107,2.83,stone);
    const halves=[[x-w/2-.74,doorX-.83],[doorX+.83,x+w/2+.72]];
    for(const [a,b] of halves){
      const span=b-a;if(span<.3)continue;
      box((a+b)/2,.36,gateZ,span,.64,.23,plinth);
      box((a+b)/2,.704,gateZ,span+.05,.085,.27,trim);
      if(span>1.7){
        const ct=Math.ceil(span/.33);
        for(let t=0;t<=ct;t++)box(a+t/ct*span,.926,gateZ,.043,.385,.063,canopy);
        box((a+b)/2,1.108,gateZ,span,.056,.061,canopy);
        hedge((a+b)/2,gateZ-front*.67,span*.86,.63,.47);
      }
    }
    for(const k of [-1,1]){
      box(doorX+k*.85,.65,gateZ,.24,1.27,.27,trim);
      box(doorX+k*.85,1.31,gateZ,.30,.08,.33,plinth);
    }
    box(doorX+.84,1.05,gateZ+front*.17,.13,.09,.065,canopy);
    box(doorX+.84,.885,gateZ+front*.17,.16,.18,.055,0xaa9573);
  }
  // A triangle extrusion, normalized to x±1, y 0…1, keeps pitched gables reusable.
  const gableShape=new T.Shape();gableShape.moveTo(-1,0);gableShape.lineTo(1,0);gableShape.lineTo(0,1);gableShape.closePath();
  const roofEnd=new T.ExtrudeGeometry(gableShape,{depth:1,steps:1,bevelEnabled:false});roofEnd.translate(0,0,-.5);
  // Main balcony sightline: modest homes, visible frontage layering and one mid-rise anchor.
  home(-25.3,29.6,10.2,9.7,2,0,1);
  home(-10.8,31.2,11.5,11.0,3,2,2);
  home(3.4,30.2,10.6,9.1,2,3,0);
  home(20.8,31.6,13.3,11.7,3,1,3);
  home(56.0,32.0,15,10.3,3,5,2);
  home(-56.9,31.2,14.8,10.9,3,5,3);
  home(-22.4,-.8,12.2,9.2,2,3,1,1);
  home(24.5,-.8,12.1,11.1,2,2,3,1);
  home(60.3,-4,13.7,9.6,3,1,0,1);
  home(-60.7,0,14.7,10.1,2,0,2,1);
  for(const side of [-1,1]){
    const z=side>0?66:-40;
    for(const [i,xx] of [-60,-26,-9,8.3,24,57].entries()){
      const stories=side>0&&(i===2||i===4)?5:2+(i%3);
      home(xx,z+Math.sin(i*2.1)*1.3,11.8+(i%3),8.4+(i%2)*.8,stories,i+1,i+1,side>0?-1:1,0);
    }
  }
  // Clear, slightly shifted third block and a distant low-contrast skyline establish real depth.
  for(let i=0;i<15;i++){
    const a=(i/15)*Math.PI*2+.21,rr=range(94,114),x=Math.cos(a)*rr,z=Math.sin(a)*rr,w=range(7.5,14),d=range(7,13),h=range(8,17.5);
    const town=pick([0xa1a9a1,0xaeb3a9,0xa6afad,0xb6b6a5]),turn=z>0?-1:1;
    box(x,h/2-.15,z,w,h,d,town);
    box(x+w*.25,h*.66,z-turn*d*.18,w*.70,h*.59,d*.77,town);
    box(x-w*.16,h+.42,z-turn*.40,w*.58,1.15,d*.47,0xadb1a5);
    box(x,h-.05,z,w+.2,.18,d+.3,0xb4b9ad);
    for(let j=1;j<h/3;j++)for(const f of [-.27,0,.27]){
      matbox(x+w*f,3*j-.55,z+turn*(d*.5+.042),w*.175,.89,.084,j%3?glass:warm2);
    }
  }
  // Quiet rooflines and canopies soften the view beyond the second street.
  for(let i=0;i<30;i++){
    const a=2*Math.PI*(i+.4)/30,rr=range(112,161);
    const x=Math.sin(a)*rr,z=Math.cos(a)*rr;
    const h=range(4.2,9.5),w=range(7,12),d=range(6,10);
    const neutral=pick([0x939d96,0xa39e94,0x9aa297,0xa3a998]);
    box(x,h/2-.17,z,w,h,d,neutral);
    box(x+.1,h+.21,z,w*1.035,.435,d*1.03,0x8c958b);
    box(x+(i%2?1:-1)*w*.23,h+.60,z-.28,w*.47,1.14,d*.52,neutral);
    for(let j=0;j<3;j++){
      const px=x+range(-w*.83,w*.83),pz=z+range(7,12),sy=range(1.9,3.3);
      place(gLeaf,tinted,px,sy*1.9,pz,sy*1.01,sy,sy*.93,0,range(0,4),0,pick([0x71836e,0x788976,0x778570]));
    }
  }
  // Mature trees alternate across the sidewalk; the front door / camera axis is kept open.
  for(const [x,z,h,v] of [[-70,20.8,6.5,2],[-50,21.4,6.0,0],[-31,21.0,6.7,3],[-19,21.3,5.8,2],[3.8,21.8,6.9,0],[12.0,22.3,5.7,1],[31.8,21.5,6.7,3],[50.6,22,6.9,1],[68,21.2,7.2,0],[-32.6,8.2,6.3,2],[-13.8,8.3,5.8,1],[13.8,8.7,6.2,0],[31,8.8,5.7,0]])tree(x,z,h,v);
  for(let i=0;i<30;i++){
    const x=range(-75,76),z=i%2?range(37,42):range(-18,-11);
    if(Math.abs(x-39)<5.2||Math.abs(x+42)<5.2)continue;
    tree(x,z,range(4.4,8.4),i%4);
  }
  // Parking lane and cars: chamfered body, separate tires, glass and warm lamps.
  const carPaints=[0x50686a,0xcaaf96,0xc9c9be,0x514f52,0x718080,0xa78272];
  function car(x,z,yaw,paint){
    const ca=Math.cos(yaw),sa=Math.sin(yaw),L=(u,v)=>[x+u*ca+v*sa,z-u*sa+v*ca];
    function cb(u,y,v,w,h,d,c){let [xx,zz]=L(u,v);box(xx,y,zz,w,h,d,c,yaw);}
    function mb(u,y,v,w,h,d,m){let [xx,zz]=L(u,v);matbox(xx,y,zz,w,h,d,m,yaw);}
    let [a,b]=L(0,0);place(gSphere,tinted,a,.61,b,2.0,.43,.84,0,yaw,0,paint);
    cb(0,.57,0,3.58,.49,1.58,paint);
    place(gSphere,glass,a,1.00,b,1.26,.50,.73,0,yaw,0);
    cb(-.03,1.40,0,1.48,.075,1.10,paint);
    cb(-.05,1.11,-.718,.10,.44,.04,paint);cb(-.05,1.11,.718,.10,.44,.04,paint);
    for(const u of [-1.22,1.22])for(const v of [-.77,.77]){
      let [xx,zz]=L(u,v);place(gPole,rubber,xx,.40,zz,.322,.16,.322,Math.PI/2,0,-yaw);
      [xx,zz]=L(u,v*1.10);place(gSphere,silver,xx,.4,zz,.181,.181,.052,0,yaw,0);
    }
    mb(1.83,.66,.52,.13,.11,.39,head);mb(1.83,.66,-.52,.13,.11,.39,head);
    cb(-1.80,.65,.56,.12,.10,.30,0x944e46);cb(-1.80,.65,-.56,.12,.10,.30,0x944e46);
  }
  car(-29,12.05,.015,carPaints[0]);car(-15,17.97,Math.PI-.019,carPaints[2]);
  car(9.1,17.92,Math.PI+.014,carPaints[1]);car(28,12.1,-.007,carPaints[3]);car(53.0,17.85,Math.PI+.014,carPaints[4]);
  car(-19.3,-22.1,.06,carPaints[2]);car(6.5,47,.01,carPaints[0]);
  // The cars keep their original lanes through the street, then follow visible
  // elliptical turnarounds before the crossings. An arc-length/time LUT keeps the
  // pace consistent, while the matched end tangents eliminate heading snaps.
  const route={left:-21.45,right:20.70,centerZ:15.08,rx:3.74,rz:2.65,
    nearZ:13.89,farZ:16.10,flare:4.05};
  const run=route.right-route.left, TAU=Math.PI*2;
  const normal=(a,b)=>Math.hypot(a,b)||1;
  const quintic=t=>t*t*t*(t*(6*t-15)+10);
  const quinticSlope=t=>30*t*t*(t-1)*(t-1);
  function trafficPose(segment,t) {
    t=Math.max(0,Math.min(1,t));
    const {left,right,centerZ,rx,rz,nearZ,farZ,flare}=route;
    if(segment===0||segment===2){
      const east=segment===0,sgn=east?1:-1;
      const x=east?left+t*run:right-t*run;
      const off=x-left,rightOff=right-x;
      const endDist=Math.min(off,rightOff),p=Math.min(1,endDist/flare);
      const inner=east?nearZ:farZ, outer=centerZ+(east?-rz:rz);
      const z=outer+(inner-outer)*quintic(p);
      const dzdx=(inner-outer)*quinticSlope(p)*(off<rightOff?1:-1)/flare;
      return {x,z,dx:sgn,dz:sgn*dzdx,speed:3.65-1.36*(1-quintic(p))};
    }
    const east=segment===1,q=t*Math.PI,sign=east?1:-1;
    return {x:(east?right:left)+sign*rx*Math.sin(q),z:centerZ-sign*rz*Math.cos(q),
      dx:sign*rx*Math.cos(q),dz:sign*rz*Math.sin(q),speed:2.29-.47*Math.pow(Math.sin(q),2)};
  }
  const routeSamples=[];
  for(let seg=0;seg<4;seg++){
    const steps=seg%2?110:300;
    for(let i=0;i<steps;i++){
      const t=i/steps, p=trafficPose(seg,t);
      routeSamples.push({seg,t,...p,seconds:0});
    }
  }
  routeSamples.push({seg:0,t:0,...trafficPose(0,0),seconds:0});
  for(let i=1;i<routeSamples.length;i++){
    const a=routeSamples[i-1], b=routeSamples[i];
    b.seconds=a.seconds+normal(b.x-a.x,b.z-a.z)/((a.speed+b.speed)*.5);
  }
  const loopTime=routeSamples.at(-1).seconds;
  function sampleTraffic(seconds) {
    const phase=((seconds%loopTime)+loopTime)%loopTime;
    let lo=0,hi=routeSamples.length-1;
    while(hi-lo>1){const mid=(hi+lo)>>1;if(routeSamples[mid].seconds<=phase)lo=mid;else hi=mid;}
    const a=routeSamples[lo],b=routeSamples[hi],w=(phase-a.seconds)/(b.seconds-a.seconds);
    const p=trafficPose(a.seg,a.t+((a.seg===b.seg?b.t:1)-a.t)*w);
    return {x:p.x,z:p.z,yaw:Math.atan2(-p.dz,p.dx),phase};
  }
  function trafficCar(name,phase,paint){
    carParts=[];car(0,0,0,paint);const parts=carParts;carParts=null;
    const vehicle=new T.Group(),materials=new Map();vehicle.name=name;
    vehicle.userData.dynamic=true;
    for(const {g,m,matrix,col} of parts){
      let mat=m;if(col!==null){if(!materials.has(col))materials.set(col,std(col,.45,.16));mat=materials.get(col);}
      const piece=new T.Mesh(g,mat);piece.name='Moving vehicle detail';piece.userData.dynamic=true;
      matrix.decompose(piece.position,piece.quaternion,piece.scale);
      piece.castShadow=true;piece.receiveShadow=true;vehicle.add(piece);
    }
    district.add(vehicle);
    return {vehicle,phase};
  }
  const traffic=[
    trafficCar('Slate town car',4.25,0x536669),
    trafficCar('Pearl saloon',4.25+loopTime*.50,0xb5b6aa)
  ];
  const updateCars=()=>{for(const moving of traffic){
    const {x,z,yaw}=sampleTraffic(moving.phase);
    moving.vehicle.position.set(x,0,z);moving.vehicle.rotation.y=yaw;
  }};
  updateCars();
  let tPrev=null;
  district.userData.tick=(dt=0,time)=>{
    if(Number.isFinite(time)&&time===tPrev)return false;
    if(Number.isFinite(time))tPrev=time;
    dt=Number.isFinite(dt)?Math.max(0,Math.min(.30,dt)):0;
    if(!dt)return false;
    for(const moving of traffic)moving.phase=(moving.phase+dt)%loopTime;
    updateCars();
    return true;
  };
  district.userData.traffic={loopTime,sample:sampleTraffic};
  // Garden benches and cycle racks are intentionally sparse.
  function bench(x,z,dir=1){
    for(let i=0;i<3;i++)box(x,.54,z+dir*(i-.8)*.14,1.69,.07,.10,0x9a7959);
    for(let i=0;i<2;i++)box(x,.76+i*.13,z+dir*.21,1.69,.101,.06,0x9a7959);
    for(const dx of [-.59,.59]){
      matbox(x+dx,.29,z,.09,.48,.45,dark);
      matbox(x+dx,.72,z+dir*.21,.07,.48,.064,dark);
    }
  }
  bench(15.4,20.55);bench(-19.6,20.75);bench(-27.4,8.9,-1);
  const poolCenters=[], lampPoints=[];
  function streetlamp(x,z,front){
    matbox(x,2.34,z,.12,4.65,.12,dark);
    matbox(x,4.63,z+front*.56,.11,.13,1.20,dark);
    matbox(x,4.54,z+front*1.10,.54,.105,.50,dark);
    matbox(x,4.475,z+front*1.10,.39,.035,.35,lamp);
    poolCenters.push([x,z+front*1.8]);lampPoints.push([x,4.45,z+front*1.1]);
  }
  for(const xx of [-68,-48,-34,-9.4,18.5,46.4,69])streetlamp(xx,20.30,-1);
  for(const xx of [-59,-24,10.1,31.5,58])streetlamp(xx,9.05,1);
  // Transparent warm falloff on the roadway makes practical lighting legible at night
  // without adding 12 shadow-casting point lights.
  const poolMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
    uniforms:{gain:{value:0}},
    vertexShader:'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec2 vUv; uniform float gain; void main(){float d=length((vUv-.5)*2.);float a=pow(max(0.,1.-d*d),3.5)*gain;gl_FragColor=vec4(1.,.55,.19,a);}',
    blending:T.AdditiveBlending
  });
  const poolGeometry=new T.PlaneGeometry(1,1); const pools=[];
  for(const [x,z] of poolCenters) {
    const s=new T.Mesh(poolGeometry,poolMat);s.name='Soft street light';s.rotation.x=-Math.PI/2;s.position.set(x,.096,z);s.scale.set(6.1,5.5,1);s.renderOrder=1;district.add(s);pools.push(s);
  }
  // Surface colors are per instance to keep ornament from multiplying draw calls.
  for(const {g,m,arr} of buckets.values()){
    const mesh=new T.InstancedMesh(g,m,arr.length);mesh.name='District • '+g.type;
    arr.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);if(c!==null)mesh.setColorAt(i,new T.Color(c));});
    mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    mesh.computeBoundingSphere();district.add(mesh);
  }
  district.userData.setNight=(t=0)=>{
    t=Number.isFinite(t)?Math.min(1,Math.max(0,t)):0;
    warm.emissiveIntensity=t*.95;warm2.emissiveIntensity=t*.60;
    lamp.emissiveIntensity=t*3.3;head.emissiveIntensity=t*.22;
    poolMat.uniforms.gain.value=t*.19;for(const p of pools)p.visible=t>.025;
  };
  district.userData.setNight(0);
  district.userData.neighborhood={frontStreetZ:15.1,balconyLooksToward:'+Z',villaCount:22,streetlights:poolCenters.length,vehiclesInMotion:traffic.length,crossings:[-36.6,33.8]};
  return district;
}
