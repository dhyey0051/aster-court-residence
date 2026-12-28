// The residence shell: dimensions are visual concept coordinates in metres, not construction drawings.
// +Z is street/front. Level IDs -2,-1,0,1,2,3,4 correspond to B2,B1,G,1,2,3,R.
// Each level owns the slab BELOW its rooms. Slab top is at the datum, so isolating
// a level never accidentally caps its open plan or the dog-leg stair behind it.
export function buildStructure(T) {
  const root = new T.Group();
  root.name = 'Residence | shell and circulation';
  const cube = new T.BoxGeometry(1,1,1);
  const cyl = new T.CylinderGeometry(.5,.5,1,18,1);
  const overlay = (name, color, roughness=.68, metalness=0, spec={})=>{
    const m = new T.MeshStandardMaterial({color, roughness, metalness, ...spec});
    m.name = name;return m;
  };
  const M = {
    lime:overlay('Ivory mineral facade',0xdad3c1,.91),
    reveal:overlay('Pale limestone reveals',0xbbae97,.79),
    edge:overlay('Sawn stone slab edge',0xa89e89,.79),
    soffit:overlay('Warm soffit concrete',0xc1b9a8,.91),
    bronze:overlay('Anodized dark bronze frames',0x463f39,.35,.65),
    brass:overlay('Satin champagne details',0x937a54,.30,.67),
    core:overlay('Warm gray circulation core',0xb3aa96,.78),
    door:overlay('Linear-brushed lift doors',0x77776f,.37,.72),
    stripe:overlay('Parking bay paint',0xcbc4a3,.86),
    asphalt:overlay('Basement power-trowelled floor',0x828379,.87),
    base:overlay('Retaining-wall concrete',0xaaa999,.89),
    stair:overlay('Honed stair treads',0xd1c6ae,.68),
    dark:overlay('Recess and rubber',0x343735,.88),
    earth:overlay('Deep-stone plinth',0x786f60,.83),
    amber:overlay('Guide lamp',0xf6cc80,.32,.28,{emissive:0xffac52,emissiveIntensity:.55}),
    sage:overlay('Electric-car bay leaf stripe',0x829383,.67),
    glass:overlay('Smoky clear side glazing',0xa9c1bb,.18,.16,{transparent:true,opacity:.28,depthWrite:false}),
    carGlass:overlay('Automotive smoked glass',0x465757,.22,.37),
    carSilver:overlay('Satin metallic saloon',0xb9bfc0,.24,.52),
    carGreen:overlay('Dark olive saloon',0x5a695d,.25,.49),
    carBlue:overlay('Slate blue saloon',0x586d79,.23,.57),
    carBronze:overlay('Champagne saloon',0xae9878,.26,.45),
    tail:overlay('Rear reflectors',0x9a4637,.27,.08)
  };
  M.amber.userData.nightEmissive = 1.8;
  const pending = new Map();
  const mx = new T.Matrix4(), q=new T.Quaternion(), p=new T.Vector3(), sc = new T.Vector3(),eu = new T.Euler();
  const up = new T.Vector3(0,1,0);
  function group(host,name,metadata={}){
    const g = new T.Group();g.name=name;Object.assign(g.userData,metadata);host.add(g);return g;
  }
  function instance(parent,geom,mat,x,y,z,sx,sy,sz,rot=null){
    if(!(sx>0&&sy>0&&sz>0))return;
    let records=pending.get(parent);
    if(!records){records=new Map();pending.set(parent,records);}
    const k=geom.uuid+mat.uuid;
    if(!records.has(k))records.set(k,{geom,mat,items:[]});
    if(rot?.isQuaternion) q.copy(rot); else q.setFromEuler(eu.set(...(rot||[0,0,0])));
    mx.compose(p.set(x,y,z),q,sc.set(sx,sy,sz));
    records.get(k).items.push(mx.clone());
  }
  function box(g,m,x,y,z,sx,sy,sz,rot){instance(g,cube,m,x,y,z,sx,sy,sz,rot)}
  function rect(g,m,x0,x1,z0,z1,bottom,top) {
    box(g,m,(x0+x1)/2,(bottom+top)/2,(z0+z1)/2,x1-x0,top-bottom,z1-z0);
  }
  function bar(g,m,x0,y0,z0,x1,y1,z1,w=.033){
    const d=new T.Vector3(x1-x0,y1-y0,z1-z0),len=d.length();if(len===0)return;
    const r=new T.Quaternion().setFromUnitVectors(up,d.normalize());
    instance(g,cyl,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,w,len,w,r);
  }
  // Walls with TRUE apertures, including an opaque sill, warm reveal, perimeter
  // aluminium frame and tinted glass. No opaque textured window planes.
  function perforated(g,side,wallY,height,openings){
    const sideWall=side==='left'||side==='right', plane=side==='left'?-7.53:side==='right'?7.53:-6.03;
    const a=sideWall?-6.1:-7.6,b=sideWall?6.10:7.6,th=.14;
    const strip=(m,s,e,y0,y1,offset=0,t=th)=>{
      if(e<=s||y1<=y0)return;
      if(sideWall)box(g,m,plane+offset,(y0+y1)/2,(s+e)/2,t,y1-y0,e-s);
      else box(g,m,(s+e)/2,(y0+y1)/2,plane+offset,e-s,y1-y0,t);
    };
    let prev=a;
    for(const [s,e,sill,head] of openings){
      strip(M.lime,prev,s,wallY,wallY+height);
      strip(M.lime,s,e,wallY,wallY+sill);
      strip(M.lime,s,e,wallY+head,wallY+height);
      strip(M.reveal,s-.05,e+.05,wallY+sill-.055,wallY+sill,0,.24);
      strip(M.bronze,s,s+.045,wallY+sill,wallY+head,0,.105);
      strip(M.bronze,e-.045,e,wallY+sill,wallY+head,0,.105);
      strip(M.bronze,s,e,wallY+sill,wallY+sill+.046,0,.105);
      strip(M.bronze,s,e,wallY+head-.046,wallY+head,0,.105);
      strip(M.glass,s+.05,e-.05,wallY+sill+.05,wallY+head-.05,0,.024);
      if(e-s>1.45)strip(M.bronze,(s+e)/2-.018,(s+e)/2+.018,wallY+sill+.03,wallY+head-.03,0,.07);
      prev=e;
    }
    strip(M.lime,prev,b,wallY,wallY+height);
  }
  const levels = [[-2,-9.14,4.57],[-1,-4.57,4.57],[0,0,3.66],[1,3.66,3.66],[2,7.32,3.66],[3,10.98,3.66],[4,14.64,2.82]];
  const labels=['B2','B1','G','01','02','03','R'];
  const cars=[M.carGreen,M.carSilver,M.carBlue,M.carBronze];
  // Sectional lofts give the cars gently tapered noses and chamfered pillars.
  // Local front faces +x. This is one small shared geometry per shell profile.
  const loft=(rows)=>{
    const pos=[],idx=[];
    rows.forEach(([x,yb,yt,w])=>pos.push(x,yb,-w*.96,x,yb,w*.96,x,yt-.065,w,x,yt,w*.80,x,yt,-w*.80,x,yt-.065,-w));
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<6;i++){const a=j*6+i,b=j*6+(i+1)%6,c=a+6,d=b+6;idx.push(a,c,b,b,c,d);}
    for(let i=1;i<5;i++){idx.push(0,i,i+1);const n=(rows.length-1)*6;idx.push(n,n+i+1,n+i);}
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setIndex(idx);geom.computeVertexNormals();return geom;
  };
  const body=loft([[-2.06,.34,.67,.65],[-1.91,.32,.85,.83],[-1.2,.33,.91,.87],[1.25,.33,.80,.86],[1.88,.36,.72,.78],[2.05,.41,.60,.65]]);
  const cabin=loft([[-1.33,.79,.82,.75],[-.76,.83,1.34,.70],[.44,.82,1.36,.69],[1.11,.76,.79,.74]]);
  const roof=loft([[-.78,1.29,1.34,.66],[-.48,1.31,1.39,.65],[.30,1.31,1.39,.65],[.46,1.29,1.35,.65]]);
  function addCar(g,x,z,angle,paint){
    const car=group(g,'Parked resident vehicle');car.position.set(x,.005,z);car.rotation.y=angle;
    for(const [ge,m] of [[body,paint],[cabin,M.carGlass],[roof,paint]]){
      // Loft winding can be seen from the interior in a section view.
      const mesh=new T.Mesh(ge,m);mesh.castShadow=true;mesh.receiveShadow=true;car.add(mesh);
    }
    box(car,M.dark,1.98,.50,0,.12,.20,.88);
    for(const sign of [-1,1]){
      box(car,M.amber,1.99,.63,sign*.52,.065,.07,.33);
      box(car,M.tail,-2.01,.66,sign*.49,.07,.09,.32);
      box(car,M.bronze,-.18,1.07,sign*.709,.09,.49,.047);
      for(const cx of [-1.24,1.28]){
        instance(car,cyl,M.dark,cx,.35,sign*.8,.62,.205,.62,[Math.PI/2,0,0]);
        instance(car,cyl,M.door,cx,.35,sign*.909,.36,.018,.36,[Math.PI/2,0,0]);
      }
    }
  }
  function garage(g,id,h){
    // Basement perimeter walls: split front wall into piers rather than block
    // the eye-level section. The front infill is removable by the viewer.
    const left=group(g,'Basement west retaining wall',{cutaway:'left'});
    const right=group(g,'Basement east retaining wall',{cutaway:'right'});
    const rear=group(g,'Basement rear retaining wall',{cutaway:'rear'});
    const front=group(g,'Basement street retaining wall',{cutaway:'front'});
    const details=group(g,'Resident parking + wayfinding');
    for(const [side,cx] of [[left,-7.51],[right,7.51]]){
      box(side,M.base,cx,h/2,0,.18,h,12.2);
      box(side,M.sage,cx+(cx<0?.095:-.095),1.2,0,.012,.36,12.0);
    }
    box(rear,M.base,0,h/2,-6.01,14.96,h,.18);
    box(front,M.base,0,h/2,6.01,14.96,h,.18);
    for(const x of [-7.0,7.0]){
      for(let z=-5.3;z<5.8;z+=2.8){
        box(details,M.reveal,x,h*.48,z,.31,h*.96,.34);
        box(details,M.dark,x,1.13,z,.32,.14,.35);
      }
    }
    const bays=[[-4.75,-4.38],[-4.75,-1.50],[-4.75,1.38],[-4.75,4.22],[4.78,.40],[4.78,3.54]];
    bays.forEach(([x,z],i)=>{
      for(const s of [-1,1])box(details,M.stripe,x,.014,z+s*1.27,4.84,.020,.063);
      const back=x+Math.sign(x)*2.33;
      box(details,M.stripe,back,.013,z,.061,.018,2.54);
      box(details,M.dark,back-Math.sign(x)*.35,.07,z,.19,.13,1.22);
      if((i+id+4)%5!==0)addCar(details,x,z,x<0?0:Math.PI,cars[(i-id)%cars.length]);
    });
    for(const z of [-3.1,2.35]){
      box(details,M.stripe,-.1,.016,z,.09,.021,.72);
      for(const s of [-1,1]) box(details,M.stripe,-.1+s*.095,.017,z-.26,.07,.021,.29,[0,s*.69,0]);
    }
    // Clusters of utility / emergency fittings are hard model details, not labels.
    for (const z of [-4.5,0,4.4]){
      box(details,M.bronze,-1.9,h-.25,z,2.2,.09,.23);
      box(details,M.amber,-1.9,h-.306,z,2.07,.025,.15);
    }
    box(details,M.sage,-7.22,1.04,.82,.18,.61,.30);
    box(details,M.dark,-7.10,1.13,.82,.10,.13,.14);
    box(details,M.sage,-7.22,1.04,-2.18,.18,.61,.30);
  }
  function circulation(g,id,h){
    const c=group(g,'Stair and passenger lift',{core:true});
    // Service strip is kept distinct from the apartment; no opaque box in the stairwell.
    if(id<4){
      box(c,M.core,2.99,h*.5,-3.54,.13,h,4.75);
      box(c,M.core,4.83,h*.5,-3.56,.12,h,4.72);
      box(c,M.core,3.91,h*.5,-3.44,1.72,h,.13);
      box(c,M.core,3.91,h*.5,-5.79,1.78,h,.12);
      rect(c,M.soffit,3.06,4.77,-5.74,-3.52,-.16,.01);
    }
    // Each lift landing has a two-panel door and a narrow illuminated arrival rail.
    const lift=group(c,'Lift landing '+String(id));
    box(lift,M.core,3.15,h*.50,-1.18,.31,h,.14);
    box(lift,M.core,4.66,h*.50,-1.18,.30,h,.14);
    box(lift,M.core,3.90,2.36+(h-2.36)*.50,-1.18,1.28,Math.max(.01,h-2.36),.14);
    box(lift,M.bronze,3.90,1.17,-1.205,1.28,2.34,.08);
    for(const x of [3.605,4.195]) box(lift,M.door,x,1.12,-1.147,.568,2.23,.043);
    box(lift,M.brass,3.9,2.31,-1.13,1.28,.047,.042);
    box(lift,M.bronze,4.67,1.20,-1.076,.095,.28,.032);
    box(lift,M.amber,4.67,1.24,-1.054,.026,.028,.008);
    box(lift,M.amber,3.9,2.55,-1.089,.22,.038,.014);
    // Small plate in front of the rear-right stair/lift. All actual stair flights
    // rise inside the slab opening to the landing at the next floor.
    rect(c,M.stair,4.89,7.40,-2.04,-1.105,-.18,0);
    if(id===4){
      const head=group(c,'Roof stair pavilion shell');
      box(head,M.core,2.99,h/2,-3.54,.15,h,4.76);
      box(head,M.core,7.35,h/2,-3.54,.17,h,4.76);
      box(head,M.core,5.17,h/2,-5.84,4.49,h,.15);
      box(head,M.core,5.37,h/2,-1.15,.92,h,.15);
      box(head,M.core,7.05,h/2,-1.15,.76,h,.15);
      box(head,M.core,6.23,2.32+(h-2.32)*.5,-1.15,.89,h-2.32,.15);
      box(head,M.bronze,6.23,1.13,-1.17,.87,2.26,.07);
      box(head,M.glass,6.23,1.31,-1.12,.69,1.60,.018);
      rect(head,M.edge,2.80,7.56,-6.0,-.96,h,h+.13);
      return;
    }
    const n=id<0?13:11,half=h*.5, zF=-2.01,zB=-4.91,run=(zF-zB)/n,rise=half/n;
    const xs=[5.50,6.78];
    for(let side=0;side<2;side++){
      for(let i=0;i<n;i++){
        const za=side===0?zF-i*run:zB+i*run, zb=side===0?za-run:za+run;
        const yy=side*half+(i+1)*rise;
        box(c,M.stair,xs[side],yy-.065,(za+zb)*.5,1.10,.13,run+.026);
        box(c,M.edge,xs[side],yy-.12,za,1.08,rise+.045,.045);
        box(c,M.reveal,xs[side],yy+.004,za,1.02,.008,.026);
      }
      const za=side===0?zF:zB,zb=side===0?zB:zF,base=side*half;
      // Shallow pitched spine and dark bronze rail following the stair.
      for(const sign of [-1,1]){
        const x=xs[side]+sign*.486;
        bar(c,M.bronze,x,base+.83,za,x,base+half+.83,zb,.045);
        for(let t=0;t<1.01;t+=.25){
          const yy=base+half*t,zz=za+(zb-za)*t;
          bar(c,M.bronze,x,yy+.05,zz,x,yy+.84,zz,.028);
        }
      }
    }
    rect(c,M.stair,4.94,7.4,-5.81,-4.89,half-.15,half);
    bar(c,M.bronze,5.00,half+.84,-5.63,7.26,half+.84,-5.63,.044);
    for(const x of [5.0,6.1,7.26])bar(c,M.bronze,x,half,-5.63,x,half+.83,-5.63,.03);
  }
  for(let index=0;index<levels.length;index++){
    const [id,datum,h]=levels[index];const g=group(root, 'Level '+labels[index],{level:id,levelId:id,datum,levelLabel:labels[index]});g.position.y=datum;
    const s=group(g,'Floor slab | core opening',{slab:true});
    const f=id<0?M.asphalt:M.soffit;
    if(id===-2){
      rect(s,f,-7.6,7.6,-6.10,6.10,-.27,0);
    } else {
      // Four slab strips around one continuous stair/lift opening. No hole is
      // merely painted on; the overhead cutaway can look between levels.
      rect(s,f,-7.60,2.955,-6.10,6.10,-.23,0);
      rect(s,f,2.955,7.60,-1.12,6.10,-.23,0);
      rect(s,f,2.955,7.60,-6.10,-5.86,-.23,0);
      rect(s,f,7.41,7.60,-5.86,-1.12,-.23,0);
      box(s,M.edge,2.955,-.122,-3.50,.025,.20,4.76);
    }
    if(id>=1&&id<=3){
      rect(s,M.edge,-7.55,7.55,6.1,7.53,-.23,-.045);
      rect(s,M.stair,-7.52,7.52,6.1,7.50,-.047,.005);
    }
    if(id===4){
      // Roof overhang is detached from columns and the core remains an opening.
      rect(s,M.edge,-7.63,7.63,6.10,7.54,-.25,-.03);
      rect(s,M.soffit,-7.60,7.60,6.10,7.51,-.032,0);
    }
    if(id>=0&&id<4){
      for(const side of ['left','right','rear']){
        const w=group(g,side+' exterior wall',{cutaway:side,exterior:true});
        const left= [[-4.92,-2.95,1.15,2.66],[-.93,1.04,1.15,2.66],[2.56,4.64,.95,2.61]];
        const right=[[-4.66,-3.52,1.68,2.71],[-.56,1.42,1.14,2.62],[2.58,4.70,.94,2.63]];
        const rear=[[-6.36,-4.44,1.18,2.62],[-2.8,-.81,1.18,2.62],[.40,1.67,1.32,2.61]];
        perforated(w,side,0,h-.2,side==='left'?left:side==='right'?right:rear);
      }
      const frame=group(g,'Street-side column structure',{cutaway:'front',exterior:true});
      for(const x of [-7.40,7.40])box(frame,M.reveal,x,(h-.18)/2,5.975,.30,h-.18,.25);
      box(frame,M.soffit,0,h-.29,5.935,14.88,.18,.23);
    }
    if(id<0)garage(g,id,h);
    circulation(g,id,h);
  }
  for(const [parent,sets] of pending){
    for(const {geom,mat,items} of sets.values()){
      if(items.length===1){
        const m=new T.Mesh(geom,mat);m.name=mat.name;
        m.matrixAutoUpdate=false;m.matrix.copy(items[0]);m.receiveShadow=!mat.transparent;m.castShadow=!mat.transparent;
        parent.add(m);continue;
      }
      const m=new T.InstancedMesh(geom,mat,items.length);m.name=mat.name;
      items.forEach((a,i)=>m.setMatrixAt(i,a));m.instanceMatrix.needsUpdate=true;
      m.computeBoundingSphere?.();m.receiveShadow=!mat.transparent;m.castShadow=!mat.transparent;parent.add(m);
    }
  }
  root.userData.shell={coordinateSystem:'+Z street; Y up',conceptOnly:true,levels:levels.map(([level,datum,height])=>({level,datum,height})),frontage:15.2,depth:12.2,roofDatum:14.64};
  return root;
}
