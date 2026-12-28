// Aster Court — original parametrically modelled close-range landscape.
// +Z faces the neighborhood street; all dimensions in metres.
export function buildGrounds(T) {
  const root = new T.Group(); root.name='Aster Court · residential grounds';
  const standard=(c,r=.82,k=0,x={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:k,...x});
  const tint=standard(0xffffff);
  const iron=standard(0x373a35,.56,.52), aged=standard(0x9a8054,.48,.44);
  const teak=standard(0x96735a,.77), soil=standard(0x494134,.99);
  const trunk=standard(0x7c6b56,.97), water=standard(0x567775,.26,.35);
  const lamp=standard(0xe9c992,.47,.1,{emissive:0xffb374,emissiveIntensity:0});
  const geom={box:new T.BoxGeometry(1,1,1), ell:new T.SphereGeometry(1,9,7),
    branch:new T.CylinderGeometry(.68,1,1,7), foliage:new T.IcosahedronGeometry(1,1),
    low:new T.IcosahedronGeometry(1,0), petal:new T.OctahedronGeometry(1)};
  const batch=new Map(), temp=new T.Object3D(), color=new T.Color(), up=new T.Vector3(0,1,0);
  let seed=824077;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const wig=(x,s)=>x+(rand()-.5)*s, take=(a)=>a[Math.floor(rand()*a.length)];
  function put(g,m,x,y,z,dx,dy,dz,c=null, rx=0,ry=0,rz=0,q=null, shadows=true){
    if(![x,y,z,dx,dy,dz].every(Number.isFinite)||Math.min(dx,dy,dz)<=0)throw new Error('Invalid grounds detail');
    const id=g+m.uuid+shadows;let b=batch.get(id);if(!b){b={g,m,transforms:[],shadows};batch.set(id,b);}
    temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);if(q)temp.quaternion.copy(q);
    temp.scale.set(dx,dy,dz);temp.updateMatrix();b.transforms.push([temp.matrix.clone(),c]);
  }
  const bx=(x,y,z,w,h,d,c,ry=0,shadow=true)=>put('box',tint,x,y,z,w,h,d,c,0,ry,0,null,shadow);
  const mat=(m,x,y,z,w,h,d,ry=0,shadow=true)=>put('box',m,x,y,z,w,h,d,null,0,ry,0,null,shadow);
  const stones=[0xc5b59a,0xb6a78f,0xcbbda2,0xbfae93,0xb9aa95,0xcdbfa7];
  const paving=[0xb6ae9c,0xbab29f,0xc5baa6,0xb1a997,0xbfb5a0,0xc7bdab];
  const drives=[0x8a867c,0x908b7e,0x969081,0xa29a88,0x9b9485];
  function tile(x0,x1,z0,z1,dx,dz,tones,top=.018,stagger=false) {
    bx((x0+x1)/2,top-.074,(z0+z1)/2,x1-x0,.10,z1-z0,0x868174,0,false);
    let iz=0;for(let z=z0;z<z1-.016;z+=dz,iz++){
      const d=Math.min(dz,z1-z)-.018;
      let x=x0, offset=stagger&&iz%2;
      while(x<x1-.016){const a=Math.min(offset?dx*.50:dx,x1-x);offset=false;
        if(a>.016)bx(x+a/2,top-.027+(rand()-.45)*.002,z+d/2+.009,a-.015,.054,d,take(tones),0,false);
        x+=a;
      }
    }
  }
  // Thin continuous pad sits above district earth, never inside the basement volume.
  bx(0,-.111,-.106,18.0,.107,18.24,0x969270,0,false);
  // Flush twin vehicle approaches; broader, paler pedestrian route is separate.
  for(const s of [-1,1]){
    tile(s<0?-8.64:1.77,s<0?-1.77:8.64,6.25,9.045,1.15,.565,drives,.026,true);
    bx(s*1.79,.047,7.64,.116,.124,2.80,0xc4b698,0,false);
    // Narrow center drain slots only, outside the entry step.
    for(let k=0;k<11;k++)bx(s*4.90+(k-5)*.33,.031,8.92,.26,.008,.065,0x5b5953,0,false);
    tile(s<0?-8.44:7.61,s<0?-7.61:8.44,-6.56,6.25,.43,.81,paving,.011,false);
  }
  tile(-1.37,1.37,7.27,9.045,.69,.58,paving,.041,true);
  bx(0,.023,8.996,2.70,.04,.083,0xc2b596,0,false);

  function masonry(x0,z0,x1,z1,cap=true){
    const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz),ca=dx/d,sa=dz/d,ry=-Math.atan2(dz,dx);
    bx((x0+x1)/2,.108,(z0+z1)/2,d,.244,.31,0x94846d,ry);
    for(let j=0;j<2;j++){
      let k=0;
      while(k<d-.015){
        const len=Math.min(d-k,j&&k===0?.379:.71),p=k+len/2;
        if(len>.013)bx(x0+p*ca,.075+j*.143,z0+p*sa,len-.01,.134,.325,take(stones),ry);
        k+=len;
      }
    }
    if(cap)bx((x0+x1)/2,.312,(z0+z1)/2,d+.024,.075,.36,0xd4c4a9,ry);
    const fenceBottom=.350, fenceTop=1.22;
    mat(iron,(x0+x1)/2,fenceBottom+.018,(z0+z1)/2,d,.046,.064,ry);
    mat(iron,(x0+x1)/2,fenceTop,(z0+z1)/2,d,.053,.103,ry);
    for(let p=.10;p<d-.065;p+=.191)mat(iron,x0+p*ca,(fenceBottom+fenceTop)/2,z0+p*sa,.025,fenceTop-fenceBottom,.028,ry);
    for(let p=.16;p<d;p+=2.2)mat(iron,x0+p*ca,(fenceBottom+fenceTop)/2,z0+p*sa,.080,fenceTop-fenceBottom,.078,ry);
  }
  masonry(-8.88,-8.93,-8.88,8.37);
  masonry(8.88,-8.93,8.88,8.37);
  masonry(-8.88,-8.93,8.88,-8.93);
  function pier(x,z,r=.43,h=1.30){
    bx(x,h*.45,z,r,h*.90,r,0xb9ac96);
    const n=Math.floor(h/.225);
    for(let j=0;j<n;j++)bx(x,(j+.5)*h/n-.01,z,r+.028,h/n-.018,r+.028,take(stones));
    bx(x,h-.13,z,r+.08,.098,r+.08,0xd4c7b0);
    mat(iron,x,h-.056,z,r+.075,.054,r+.075);
    mat(lamp,x,h-.025,z,r*.67,.025,r*.67,0,false);
    mat(iron,x,h+.020,z,r+.049,.075,r+.051);
  }
  for(const s of [-1,1]){
    pier(s*8.88,8.48,.50,1.38);
    pier(s*1.56,8.42,.364,1.37);
    pier(s*8.88,-8.93,.43,1.37);
  }
  // The two sides of the open pedestrian gate read clearly but leave the
  // central approach unobstructed. Garage bays have open entries of their own.
  function gate(s){
    const p=[s*1.365,8.455],a=s*1.25,d=.78;
    const cos=Math.cos(a),sin=Math.sin(a),ry=-a;
    const xy=t=>[p[0]-s*t*cos,p[1]-s*t*sin];
    let [x,z]=xy(d/2);
    for(const y of [.19,1.08])mat(iron,x,y,z,d,.043,.041,ry);
    for(let t=.04;t<d;t+=.118){[x,z]=xy(t);mat(iron,x,.63,z,.025,.88,.026,ry);}
    [x,z]=xy(d-.05);mat(aged,x,.68,z,.064,.11,.046,ry);
  }
  gate(-1);gate(1);
  // Satin brass entry nameplate on the right pedestrian pier, not a fabricated address.
  const glyph={
    A:['01110','10001','10001','11111','10001','10001','10001'],
    S:['01111','10000','10000','01110','00001','00001','11110'],
    T:['11111','00100','00100','00100','00100','00100','00100'],
    E:['11111','10000','10000','11110','10000','10000','11111'],
    R:['11110','10001','10001','11110','10100','10010','10001']
  };
  mat(iron,1.56,.82,8.626,.318,.142,.023);
  for(let i=0;i<5;i++)for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(glyph['ASTER'[i]][j][k]==='1')
    mat(aged,1.413+(i*6+k)*.009,.846-j*.009,8.641,.010,.009,.004,0,false);

  const greens=[0x49704e,0x526d45,0x698154,0x758a56,0x5e754d,0x809363];
  function rod(x0,y0,z0,x1,y1,z1,r,m=trunk){
    const dv=new T.Vector3(x1-x0,y1-y0,z1-z0),d=dv.length();
    if(d<.001)return;const q=new T.Quaternion().setFromUnitVectors(up,dv.multiplyScalar(1/d));
    put('branch',m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,r,d,r,null,0,0,0,q);
  }
  function clump(x,y,z,w,h,d,index=0,flowers=false){
    const g=index%2?'foliage':'low';
    put(g,tint,x,y+h*.50,z,w*.48,h*.51,d*.47,greens[index%greens.length],.11,rand()*7,.13);
    for(let k=0;k<5;k++){
      const a=k*2.399+rand()*.14;
      let sx=x+Math.cos(a)*w*.29,sz=z+Math.sin(a)*d*.32,yy=y+h*wig(.44,.27);
      put('low',tint,sx,yy,sz,w*.28,h*.32,d*.26,greens[(index+k)%greens.length],.17,a,.11);
      if(flowers&&k%2===0)put('petal',tint,sx,yy+h*.30,sz,.045,.035,.042,take([0xcfc2af,0xded6bc,0xbda886]),.04,a,.12);
    }
  }
  function tuft(x,y,z,s) {
    for(let j=0;j<5;j++){
      const a=j*2.399, r=s*(.10+.04*j);
      put('ell',tint,x+Math.sin(a)*r,y+s*.32,z+Math.cos(a)*r,s*.043,s*.44,s*.029,greens[(j+2)%greens.length],.36,a,.18,null,false);
    }
  }
  function tree(x,y,z,h,r,tone=0){
    rod(x,y,z,x+.077,y+h*.68,z-.087,h*.032);
    for(let j=0;j<7;j++){
      const a=j*2.399+.7,rr=(.26+rand()*.57)*r;
      const xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr;
      const b=y+(j===0?.86:wig(.70,.24))*h;
      rod(x,y+h*.40,z,xx,b,zz,h*.012);
      put('foliage',tint,xx,b,zz,r*wig(.58,.25),h*wig(.18,.09),r*wig(.49,.2),greens[(tone+j%3)%greens.length],.22,a,wig(.04,.24));
      put('low',tint,xx+.04,b+h*.08,zz-.025,r*.37,h*.102,r*.32,greens[(tone+2+j%4)%greens.length],.1,a,.1,null,false);
    }
  }
  function borderBed(cx,cz,w,d,h=.12, flower=false){
    bx(cx,h*.42,cz,w,h*.84,d,0x97866d);
    bx(cx,h*.93,cz,w-.088,.028,d-.092,0x554838,0,false);
    const long=w>d, l=Math.max(w,d), n=Math.max(2,Math.round(l/.46));
    for(let i=0;i<n;i++){
      let p=(i+.5)/n*l-l*.5,pos=long?[cx+p,cz+wig(0,d*.22)]:[cx+wig(0,w*.25),cz+p];
      const f=i%3===2;
      if(f)tuft(pos[0],h,pos[1],wig(.42,.16));
      else clump(pos[0],h,pos[1],long?wig(.54,.18):w*.75,wig(.31,.16),long?d*.72:wig(.51,.15),i,flower&&i%2===0);
    }
  }
  // The approach planting is restrained so first-floor balcony views stay open.
  for(const s of [-1,1]){
    borderBed(s*8.70,5.26,.46,3.05,.126,true);
    borderBed(s*8.69,.70,.40,4.99,.112,false);
    borderBed(s*8.69,-4.20,.40,3.13,.111,true);
    borderBed(s*1.55,7.89,.31,.85,.078,true);
    // Potted pollinator shrubs at the wall, not in the car path.
    bx(s*7.14,.14,6.43,.59,.28,.51,0x9b8d76);
    clump(s*7.14,.30,6.43,.58,.37,.55,s<0?3:2,true);
  }
  // Garden court behind the residence, under the flank canopy.
  tile(-6.71,6.70,-8.38,-6.29,.86,.66,paving,.015,true);
  borderBed(0,-8.68,12.85,.49,.122,true);
  for(const s of [-1,1]){
    bx(s*7.68,-.014,-7.40,1.91,.063,2.43,0x6d754e,0,false);
    tree(s*7.74,-.012,s<0?-7.39:-7.93,s<0?3.58:3.05,s<0?1.13:.96,s<0?1:0);
    borderBed(s*7.56,-8.47,1.51,.48,.122,true);
    const b=s*3.72;
    mat(teak,b,.45,-7.08,1.63,.085,.48);
    for(const p of [-1,1])mat(iron,b+p*.64,.218,-7.08,.15,.44,.39);
    for(let k=0;k<3;k++)mat(teak,b,.68+k*.098,-6.86,1.63,.064,.055);
    for(const p of [-1,1])mat(iron,b+p*.64,.62,-6.866,.062,.27,.060);
  }
  // Low reflecting trough gives the rear garden an intentional focal point.
  bx(0,.125,-7.45,3.05,.225,.92,0xb6aa92);
  mat(soil,0,.241,-7.45,2.86,.02,.737);
  mat(water,0,.249,-7.45,2.80,.015,.68,0,false);
  for(const s of [-1,1]){
    bx(0,.255,-7.45+s*.415,3.05,.067,.11,0xd4c4a8);
    bx(s*1.47,.255,-7.45,.106,.067,.79,0xd4c4a8);
  }
  const lights=[];
  function warm(x,y,z,v,dist){
    const a=new T.PointLight(0xffca89,0,dist,2);a.position.set(x,y,z);root.add(a);lights.push([a,v]);
  }
  for(const s of [-1,1]){
    warm(s*1.61,1.34,8.65,1.55,3.6);
    for(const p of [7.02,-6.7]){
      const x=s*(p>0?8.64:6.24), z=p;
      mat(iron,x,.212,z,.087,.424,.087);
      mat(lamp,x,.401,z+.044,.055,.026,.015,0,false);
      mat(iron,x,.449,z,.104,.096,.093);
    }
  }
  for(const b of batch.values()){
    const n=b.transforms.length, m=new T.InstancedMesh(geom[b.g],b.m,n);
    m.name='Compound '+b.g;
    for(let i=0;i<n;i++){m.setMatrixAt(i,b.transforms[i][0]);if(b.transforms[i][1]!==null)m.setColorAt(i,color.setHex(b.transforms[i][1]));}
    m.castShadow=b.shadows;m.receiveShadow=true;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
    m.computeBoundingSphere();root.add(m);
  }
  root.userData.setNight=(n=0)=>{
    n=Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
    lamp.emissiveIntensity=.03+2.85*n;
    for(const [l,v] of lights)l.intensity=v*n;
  };
  root.userData.setNight(0);
  root.userData.plot={ right:9.06,left:-9.06,rear:-9.23,front:9.045 };
  return root;
}

