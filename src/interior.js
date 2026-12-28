/* Aster Residence | furnished visual interpretation of the supplied two-bedroom plan.
 * Coordinates in metres; +Z looks toward the front balcony. No external assets.
 * The stair / lift core in the rear-right corner is intentionally excluded.
 */
import {levelStyle as styling2} from './level2-style.js';
import {levelStyle as styling3} from './level3-style.js';

export function interiorViews(level = 1) {
  const f = level * 3.66, shot=(p,t,fov=54)=>({position:[p[0],p[1]+f,p[2]],target:[t[0],t[1]+f,t[2]],fov});
  return {
    living:shot([0.88,1.58,4.9],[-4.40,1.06,2.0],61),
    dining:shot([-0.12,1.59,-0.35],[-5.1,1.03,-4.25],60),
    kitchen:shot([-4.45,1.59,-1.6],[-1.15,1.16,-4.9],59),
    bedroom:shot([2.52,1.53,5.48],[5.9,1.04,4.2],62),
    study:shot([2.65,1.53,0.72],[5.95,1.0,1.55],62),
    balcony:shot([-3.0,1.56,6.55],[-1.8,1.3,23.0],65),
  };
}

export function buildInterior(T) {
  const root = new T.Group(); root.name='Residences • furnished interiors';
  const geom={}, materials={}, tex={}, diningLights=[];
  const v=new T.Vector3(), q=new T.Quaternion(), sc=new T.Vector3(), e=new T.Euler();
  const rand=(n)=>{const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a);};
  // Texture tiles are painted once on a small local canvas: wood pore, vein, weave.
  function makeTile(name,n,paint) {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=n;c.height=n;
    let k;try{k=c.getContext('2d');}catch(_){return null;}if(!k)return null;
    paint(k,n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;
    if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=4;t.name=name;tex[name]=t;return t;
  }
  const wood=makeTile('quarter-sawn oak',256,(k,n)=>{
    k.fillStyle='#a8825a';k.fillRect(0,0,n,n);
    for(let i=0;i<270;i++){const b=rand(i+1);k.strokeStyle=b<.55?'rgba(83,48,24,'+(0.06+b*.16)+')':'rgba(239,201,144,'+(b*.20)+')';
      const y=rand(i+82)*n;k.beginPath();k.moveTo(0,y);for(let j=0;j<=8;j++)k.lineTo(j*n/8,y+2.2*Math.sin(j*.8+i));k.stroke();}
  });
  const parquet=makeTile('smoked oak plank floor',384,(k,n)=>{
    k.fillStyle='#af8b66';k.fillRect(0,0,n,n);
    for(let z=0;z<12;z++){const h=n/12;
      for(let step=-1;step<3;step++){let x=(step+((z%4)*.25))*n*.5;const g=rand(33*z+step+20);
        k.fillStyle='rgb('+[160+Math.round(26*g),125+Math.round(25*g),89+Math.round(26*g)].join(',')+')';k.fillRect(x,z*h,n*.5-1,h-1);
        for(let i=0;i<14;i++){let y=z*h+2+rand(903*z+step*18+i)*(h-4);k.strokeStyle=i%4===0?'rgba(246,225,180,.16)':'rgba(66,41,21,.11)';
          k.lineWidth=.7;k.beginPath();k.moveTo(x,y);k.bezierCurveTo(x+35,y+3,x+105,y-2,x+n*.5,y);k.stroke();}}
    }
  });
  const stone=makeTile('vein-cut limestone',256,(k,n)=>{
    k.fillStyle='#d5c7b0';k.fillRect(0,0,n,n);for(let i=0;i<130;i++){
      const y=rand(i+815)*n;k.strokeStyle='rgba(122,105,80,'+(.03+rand(i+88)*.10)+')';k.lineWidth=.4+rand(i+9)*2.5;
      k.beginPath();k.moveTo(0,y);k.bezierCurveTo(n*.35,y+3+5*Math.sin(i),n*.58,y-2+3*Math.cos(i),n,y);k.stroke();}
  });
  const linen=makeTile('linen weave',64,(k,n)=>{
    k.fillStyle='#eee7d7';k.fillRect(0,0,n,n);for(let i=0;i<n;i+=2){k.fillStyle='rgba(126,111,88,'+(i%6===0?.18:.08)+')';k.fillRect(i,0,1,n);k.fillRect(0,i,n,1);}
  });
  function mat(k,c,opts={}){materials[k]=new T.MeshStandardMaterial({color:c,roughness:.76,...opts});}
  mat('ivory',0xd6c7b1);mat('plaster',0xe3dbca);mat('stone',stone?0xfffaf1:0xcaba9c,{map:stone,roughness:.56});
  mat('floor',parquet?0xf7e4cb:0xb39068,{map:parquet,roughness:.6});
  mat('walnut',wood?0x80634c:0x74533e,{map:wood,roughness:.58});mat('oak',wood?0xffdfb3:0xaa8054,{map:wood});
  mat('bronze',0x977853,{metalness:.62,roughness:.38});mat('metal',0x343735,{metalness:.55,roughness:.39});
  mat('ink',0x272c2b);mat('inksoft',0x3f4745);mat('rug',linen?0xa89982:0xab9880,{map:linen,roughness:.98});
  mat('cream',linen?0xffecd3:0xe4d8c5,{map:linen,roughness:1});mat('chalk',0xf0e7d9,{roughness:.72});
  mat('moss',linen?0x647457:0x6b785d,{map:linen});mat('cognac',0xa16948,{roughness:.61});
  mat('clay',0xb56f53);mat('olive',0x5e7150);mat('leaf',0x52634d);mat('lightleaf',0x89946e);
  mat('sage',0xa4ad9c);mat('paper',0xece2cb);mat('ceramic',0xd9d1c3,{roughness:.31});
  mat('edge',0x766e60);mat('screen',0x182527,{roughness:.22});mat('mirror',0xa5b6b4,{metalness:.56,roughness:.20});
  mat('glow',0xffdeb0,{emissive:0xffba72,emissiveIntensity:.7,roughness:.5});mat('tile',0xb3beb5,{roughness:.40});
  mat('drape',0xdfd5c0,{roughness:1,side:T.DoubleSide});mat('floral',0xc78d76);mat('water',0x788e8c,{roughness:.20});
  const interiors=[
    {label:'Natural oak & oatmeal',floorLabel:'warm oak',tone:{},drawRug:paintL1Rug,drawArt:paintL1Art},
    {label:'Smoked walnut & olive',floorLabel:'smoked walnut',ground:'#725338',planks:[115,88,63],tone:{
      walnut:wood?0x5b4c3f:0x463229,oak:wood?0xc5a780:0x885d3f,cream:0x8a9877,moss:0x6e7851,
      ivory:0x88846d,rug:0x7b614d,cognac:0xb6714e,clay:0xa85d40,sage:0x6a7558,
      plaster:0xe1cbb3,drape:0xc5ad91,bronze:0xb18e56}},
    {label:'Whitewashed ash & slate blue',floorLabel:'whitewashed ash',ground:'#d1c7b5',planks:[205,200,186],tone:{
      walnut:wood?0xbcad98:0x837670,oak:wood?0xffe5cf:0xcdbda8,cream:0xe7e6e0,moss:0x829ea5,
      ivory:0xb8c0bd,rug:0xa8b8b8,cognac:0x6f8995,clay:0x648696,sage:0xa1b2ac,
      plaster:0xe9e8e0,drape:0xe0e4de,bronze:0xb8b5a5}},
  ].map((base,i)=>i===0?base:{...base,...(i===1?styling2:styling3),tone:{...base.tone,...(i===1?styling2:styling3)?.tone}});
  function paintL1Rug(k,n){
    k.fillStyle='#d5c4a8';k.fillRect(0,0,n,n);
    for(let i=0;i<13;i++){
      const x=(.055+i*.07)*n;k.fillStyle=i%3===0?'#ac9271':'#c2ae90';k.fillRect(x,0,n*.009,n);
    }
    for(let i=0;i<n;i+=3){k.fillStyle=i%2?'rgba(255,249,222,.10)':'rgba(110,90,66,.11)';k.fillRect(0,i,n,1);}
    k.strokeStyle='#ac9375';k.lineWidth=n*.012;k.strokeRect(n*.032,n*.047,n*.936,n*.906);
  }
  function paintL1Art(k,n,alternate){
    k.fillStyle='#efe5d1';k.fillRect(0,0,n,n);
    k.fillStyle='#a6895f';k.beginPath();k.arc(n*(alternate?.61:.42),n*.34,n*.098,0,Math.PI*2);k.fill();
    for(let i=0;i<3;i++){
      k.fillStyle=['#c0a777','#978c6b','#6c775b'][i];
      k.beginPath();k.moveTo(n*.12,n*(.57+i*.095));
      k.bezierCurveTo(n*.31,n*(.39+i*.12),n*.59,n*(.74+i*.05),n*.88,n*(.45+i*.14));
      k.lineTo(n*.88,n*.88);k.lineTo(n*.12,n*.88);k.closePath();k.fill();
    }
  }
  function paintPlanks(k,n,set){
    k.fillStyle=set.ground;k.fillRect(0,0,n,n);
    for(let j=0;j<12;j++)for(let i=-1;i<3;i++){
      const d=n/12,x=(i+(j%4)*.25)*n/2,y=j*d,g=(rand(427+j*37+i)-.50)*21;
      k.fillStyle='rgb('+set.planks.map(c=>Math.round(c+g)).join(',')+')';k.fillRect(x,y,n/2-1,d-.8);
      for(let a=0;a<12;a++){
        const yy=y+Math.max(1,rand(a+i*8+j*123)*(d-2));k.lineWidth=a%4?.75:1.10;
        k.strokeStyle=a%4?'rgba(69,49,32,.10)':'rgba(255,247,224,.16)';
        k.beginPath();k.moveTo(x,yy);k.bezierCurveTo(x+n*.18,yy+1.5,x+n*.31,yy-1,x+n*.5,yy);k.stroke();
      }
    }
  }
  function clothPattern(k,n,level,bed){
    const scheme=level===2?(bed?['#63704e','#b9a383','#974f34','#7e8c68']:['#745644','#c18d60','#9e6145','#4d5638']):
      (bed?['#718992','#dce4e1','#54717e','#a1b9bb']:['#b8c4c0','#e1e6dc','#7e989c','#9caeb0']);
    k.fillStyle=scheme[0];k.fillRect(0,0,n,n);
    if(level===2){
      for(let q=-n;q<2*n;q+=n/4){
        k.strokeStyle=scheme[1];k.lineWidth=n*.013;k.beginPath();k.moveTo(-1,q);k.lineTo(n,q+n/2);k.lineTo(n,q+n/2+n/12);k.lineTo(0,q+n/12);k.stroke();
        k.fillStyle=scheme[2];k.fillRect(0,q+n*.12,n,n*.036);
      }
      k.strokeStyle=scheme[3];k.lineWidth=n*.025;k.strokeRect(n*.052,n*.060,n*.896,n*.88);
    }else{
      for(let i=0;i<6;i++){
        const x=n*(.04+.17*i);k.fillStyle=scheme[i%2?3:1];k.fillRect(x,0,n*.049,n);k.fillStyle=scheme[2];k.fillRect(x+n*.057,0,n*.013,n);
      }
      k.fillStyle=scheme[1];k.fillRect(0,n*.044,n,n*.044);k.fillRect(0,n*.913,n,n*.044);
    }
    for(let y=0;y<n;y+=3){k.fillStyle=y%6?'rgba(255,245,224,.055)':'rgba(30,36,32,.065)';k.fillRect(0,y,n,1);}
  }
  function artPattern(k,n,level,alternate){
    k.fillStyle=level===2?'#e7d1af':'#edf0e9';k.fillRect(0,0,n,n);
    const p=level===2?['#98553b','#667357','#c7864c','#402e2c']:['#5f808e','#a4babe','#c3c7ae','#46646f'];
    if(level===2){
      k.fillStyle=p[alternate?1:0];k.fillRect(n*.26,n*.22,n*.38,n*.63);
      k.fillStyle=p[3];k.fillRect(n*.60,n*.48,n*.17,n*.31);
      k.fillStyle=p[2];k.beginPath();k.arc(n*.58,n*.39,n*.22,0,Math.PI*2);k.fill();
      k.fillStyle=p[1];k.fillRect(n*.21,n*.72,n*.34,n*.065);
    }else{
      k.fillStyle=p[1];k.beginPath();k.arc(n*.66,n*.31,n*.12,0,Math.PI*2);k.fill();
      for(let i=0;i<3;i++){
        k.fillStyle=p[i===2?3:i];const y=n*(.49+i*.16);
        k.beginPath();k.moveTo(n*.11,y+n*.22);k.bezierCurveTo(n*.28,y-n*(alternate?.17:.08),n*.54,y+n*.18,n*.88,y-n*.07);k.lineTo(n*.88,n*.86);k.lineTo(n*.11,n*.86);k.closePath();k.fill();
      }
    }
    for(let i=0;i<1040;i++){k.fillStyle=i%2?'rgba(255,252,236,.12)':'rgba(28,35,44,.08)';k.fillRect(rand(i+34)*n,rand(i+356)*n,1,1);}
  }
  const levelMats=interiors.map((set,index)=>{
    const out={...materials};
    const change=(key,color,map)=>{const m=(out[key]??(key==='headboard'?materials.cognac:materials.cream)).clone();m.color.setHex(color);
      if(map!==undefined)m.map=map;out[key]=m;};
    for(const [key,color] of Object.entries(set.tone))change(key,color);
    if(index===0){
      const rug=makeTile('L1 tactile oatmeal flatweave',256,set.drawRug);
      change('ivory',rug?0xffffff:0xc6b49d,rug);
      for(let j=0;j<2;j++){const art=makeTile('L1 dune study '+j,256,(k,n)=>set.drawArt(k,n,j));change('art'+j,art?0xffffff:j?0x7e8561:0x977951,art);}
      return out;
    }
    const floor=makeTile(set.floorLabel,384,(k,n)=>paintPlanks(k,n,set));
    const rug=makeTile(set.label+' / woven rug',256,(k,n)=>set.drawRug?set.drawRug(k,n):clothPattern(k,n,index+1,false));
    const throwMap=makeTile(set.label+' / bed throw',256,(k,n)=>set.drawThrow?set.drawThrow(k,n,false):clothPattern(k,n,index+1,true));
    change('floor',floor?0xffffff:index===1?0x775c43:0xd1c9b9,floor);
    // The inset is the large living-room carpet face. Bedroom rugs use the same weave quietly.
    change('ivory',rug?0xffffff:index===1?0x956b51:0xb5c3c2,rug);
    change('rug',rug?0xcec8bb:index===1?0x725849:0x9babab,rug);
    change('bedThrow',throwMap?0xffffff:index===1?0x62714a:0x718992,throwMap);
    const guest=makeTile(set.label+' / guest throw',256,(k,n)=>set.drawThrow?set.drawThrow(k,n,true):clothPattern(k,n,index+1,false));
    change('spareThrow',guest?0xffffff:index===1?0x98583b:0x92a6a8,guest);
    for(let j=0;j<2;j++){const art=makeTile(set.label+' / art '+j,256,(k,n)=>set.drawArt?set.drawArt(k,n,!!j):artPattern(k,n,index+1,j));
      change('art'+j,art?0xffffff:index===1?(j?0x667a50:0xbb764d):(j?0x9cb9b8:0x6c90a6),art);}
    return out;
  });
  geom.box=new T.BoxGeometry(1,1,1);geom.round=new T.BoxGeometry(1,1,1,7,7,7);
  {const p=geom.round.attributes.position,normal=geom.round.attributes.normal;
    for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      let cx=Math.max(-.37,Math.min(.37,x)),cy=Math.max(-.37,Math.min(.37,y)),cz=Math.max(-.37,Math.min(.37,z));
      const u=x-cx,w=y-cy,a=z-cz,L=Math.sqrt(u*u+w*w+a*a)||1;
      p.setXYZ(i,cx+.13*u/L,cy+.13*w/L,cz+.13*a/L);normal.setXYZ(i,u/L,w/L,a/L);
    }}
  geom.egg=new T.SphereGeometry(.5,14,10);geom.cyl=new T.CylinderGeometry(.5,.5,1,24);
  geom.vase=new T.LatheGeometry([[.21,-.5],[.33,-.46],[.48,-.22],[.49,.02],[.38,.22],[.25,.34],[.25,.49],[.26,.50]]
    .map(a=>new T.Vector2(...a)),24);
  geom.shade=new T.CylinderGeometry(.36,.5,1,24);
  function fit(level){
    const theme=interiors[level-1], finishes=levelMats[level-1];
    const floor=new T.Group();floor.name='Apartment L'+level;floor.position.y=3.66*level;floor.userData.level=level;
    floor.userData.interior=true;floor.userData.finish=theme.label;floor.userData.views=interiorViews(level);root.add(floor);
    const batches=new Map();
    function obj(k,m,x,y,z,sx,sy,sz,ry=0,rz=0,rx=0){
      if(!finishes[m])throw Error('Unknown finish '+m);
      const key=k+'|'+m,arr=batches.get(key)||[];if(!batches.has(key))batches.set(key,arr);
      arr.push(new T.Matrix4().compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),sc.set(sx,sy,sz)));
    }
    const b=(...a)=>obj('box',...a),r=(...a)=>obj('round',...a),s=(...a)=>obj('egg',...a);
    const cyl=(m,x,y,z,d,h,ry=0)=>obj('cyl',m,x,y,z,d,h,d,ry);
    const rod=(m,x,z,y0,y1,d)=>cyl(m,x,(y0+y1)/2,z,d,y1-y0);
    const beam=(m,x0,y0,z0,x1,y1,z1,d)=>{
      const d3=new T.Vector3(x1-x0,y1-y0,z1-z0),key='cyl|'+m;const arr=batches.get(key)||[];if(!batches.has(key))batches.set(key,arr);
      arr.push(new T.Matrix4().compose(new T.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),
        new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d3.clone().normalize()),new T.Vector3(d,d3.length(),d)));};
    // Room finishes use metre-based UVs and one continuous world orientation.
    function surface(n,m,x0,x1,z0,z1,y=.025,repeat=5.4){
      const geo=new T.PlaneGeometry(x1-x0,z1-z0);geo.rotateX(-Math.PI/2);
      const pos=geo.attributes.position,uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(pos.getX(i)+(x1+x0)/2)/repeat,(pos.getZ(i)+(z0+z1)/2)/repeat);
      const mesh=new T.Mesh(geo,finishes[m]);mesh.position.set((x0+x1)/2,y,(z0+z1)/2);mesh.receiveShadow=true;mesh.name=n;floor.add(mesh);
    }
    surface('living / dining • '+theme.floorLabel,'floor',-7.44,7.44,-1.15,5.975);
    surface('rear living zone • '+theme.floorLabel,'floor',-7.44,2.98,-5.99,-1.15);
    for(const zc of [-4.82,-2.97])surface('bathroom • honed stone','tile',.88,2.89,zc-.86,zc+.86,.043,2);
    // Inner partitions with real openings: partition face at x=1.55, two bedroom doors left open.
    const halfH=1.41,H=2.82,dt=.115;
    function wallX(x,z0,z1,finish='plaster'){b(finish,x,halfH+.04,(z0+z1)/2,dt,H,z1-z0);b('oak',x,.085,(z0+z1)/2,dt+.014,.11,z1-z0);}
    function wallZ(z,x0,x1,finish='plaster'){b(finish,(x0+x1)/2,halfH+.04,z,x1-x0,H,dt);b('oak',(x0+x1)/2,.085,z,x1-x0,.11,dt+.014);}
    function openX(x,zc,w=.92){b('plaster',x,2.59,zc,dt,.55,w);for(const i of [-1,1])b('oak',x,1.15,zc+i*w/2,dt+.036,2.22,.045);b('oak',x,2.30,zc,.15,.07,w+.06);}
    wallX(1.71,.1,.45);openX(1.71,.94,.98);wallX(1.71,1.43,3.08);openX(1.71,3.56,.96);wallX(1.71,4.04,5.98);
    wallZ(.09,1.71,7.41);wallZ(2.74,1.71,7.41);
    // Pinch-pleated linen gathered at the glazing jambs keeps the balcony view and door clear.
    function drape(x,w){
      const col=42,row=4,ys=[.085,.35,1.18,2.12,2.81],verts=[],idx=[];
      for(let j=0;j<=row;j++)for(let i=0;i<=col;i++){
        const t=i/col,p=t*Math.PI*12.5,wr=(.88+.12*(1-j/row));
        verts.push(x+(t-.5)*w*wr,ys[j]-.024*(1-j/row)*Math.pow(Math.sin(p),2),
          5.78+.054*Math.sin(p)+.020*Math.cos(p*2)+.030*Math.sin(t*5.3)*(1-j/row));
        if(i<col&&j<row){let a=j*(col+1)+i;idx.push(a,a+1,a+col+1,a+1,a+col+2,a+col+1);}
      }
      const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
      const m=new T.Mesh(g,finishes.drape);m.name='gathered linen curtain';m.castShadow=true;m.receiveShadow=true;floor.add(m);
    }
    drape(-7.02,.57);drape(-.02,.48);drape(2.13,.48);drape(7.02,.57);
    b('bronze',-3.53,2.855,5.77,7.28,.028,.03);b('bronze',4.59,2.855,5.77,5.42,.028,.03);
    // Two compact baths north of the entry gallery; screens don't block the core.
    wallX(.82,-5.90,-5.18);openX(.82,-4.73,.90);wallX(.82,-4.28,-3.38);openX(.82,-2.92,.92);wallX(.82,-2.46,-1.98);
    wallZ(-3.88,.82,2.92);wallZ(-1.98,.82,2.92);
    // Small furniture and curated objects scaled for actual human perspectives.
    function vase(x,y,z,h,material='ceramic'){obj('vase',material,x,y+h/2,z,h*.52,h,h*.52);}
    function book(x,y,z,l=.34,theta=0,m='moss'){b(m,x,y+.025,z,l,.05,l*.76,theta);b('paper',x,y+.054,z,l*.98,.013,l*.72,theta);}
    function plant(x,z,size,base=0){
      const h=size*.32;obj('vase','ceramic',x,base+h*.5+.03,z,size*.30,h,size*.30);
      for(let j=0;j<9;j++){const a=j*2.399963+level*.25,rad=size*(.095+(j%3)*.045),hh=base+size*(.42+(j%4)*.12);
        beam('leaf',x,base+h*.60,z,x+Math.cos(a)*rad,hh,z+Math.sin(a)*rad,.012+size*.008);
        s(j%3?'leaf':'lightleaf',x+Math.cos(a)*rad,hh+.06*size,z+Math.sin(a)*rad,size*.12,size*.34,size*.17,a,.37*Math.sin(a),.37*Math.cos(a));}
    }
    function table(x,z,w,d,top=.74,stoneTop=false){r(stoneTop?'stone':'oak',x,top,z,w,.1,d);for(const dx of [-1,1])for(const dz of [-1,1])b('walnut',x+dx*w*.39,top/2,z+dz*d*.34,.07,top,.07);}
    function pendant(x,z,y,diam=.34){
      rod('bronze',x,z,y+.07,3.40,.019);cyl('bronze',x,3.40,z,.10,.035);
      s('glow',x,y,z,diam,diam*.93,diam);cyl('bronze',x,y+diam*.42,z,diam*.32,.07);}
    function chair(x,z,ang=0,leather=false){
      const m=leather?'cognac':'cream',cs=Math.cos(ang),sn=Math.sin(ang);
      const at=(lx,lz)=>[x+lx*cs+lz*sn,z-lx*sn+lz*cs];
      let p=at(0,-.23);r(m,p[0],.78,p[1],.60,.55,.125,ang,0,-.075);
      r(m,x,.49,z,.60,.13,.59,ang);for(let i of [-1,1])for(let j of [-1,1]){
        p=at(i*.21,j*.22);b('walnut',p[0],.245,p[1],.05,.44,.05,ang);}}
    function lampside(x,z,top=.53){cyl('bronze',x,top+.033,z,.25,.04);
      rod('bronze',x,z,top+.04,top+.39,.045);obj('shade','cream',x,top+.49,z,.34,.26,.34);cyl('glow',x,top+.36,z,.28,.012);}
    function coffee(x,z,diam,ht){cyl('walnut',x,ht*.49,z,diam*.50,ht*.92);cyl('stone',x,ht,z,diam,.08);}
    const sofa=finishes.sofa?'sofa':'cream',headboard=finishes.headboard?'headboard':'cognac';
    // Lounge: lounge suite angled towards uninterrupted rear walnut and stone media wall.
    r('rug',-3.20,.053,2.45,5.12,.035,3.63);r('ivory',-3.20,.075,2.45,4.90,.018,3.42);
    // sofa faces rear towards media; walnut plinth lifts the textile body off the floor
    b('walnut',-3.58,.15,3.57,3.68,.22,.87);r(sofa,-3.58,.38,3.58,3.85,.43,1.03);
    r(sofa,-3.58,.71,3.98,3.63,.67,.23);
    for(let j=0;j<3;j++)r(sofa,-4.79+j*1.20,.59,3.48,1.16,.23,.77);
    for(let i of [-1,1])r(sofa,-3.58+i*1.84,.61,3.55,.22,.62,.98);
    r(level===2?'clay':'moss',-4.91,.79,3.68,.49,.43,.15,.09,-.09,-.12);
    r('cognac',-2.26,.78,3.67,.46,.38,.15,-.10,.08,-.14);
    coffee(-3.64,2.12,1.24,.39);coffee(-2.92,1.82,.70,.29);
    vase(-3.72,.44,2.10,.20,'inksoft');book(-3.37,.44,2.13,.28,-.18);book(-2.90,.34,1.85,.24,.29,'clay');
    // West-side reading pair with tactile arms and walnut framed backs.
    for(const z of [1.42,2.55]){
      r('cognac',-5.63,.49,z,.78,.23,.72);r('cognac',-5.94,.74,z,.19,.50,.78);
      for(const j of [-1,1]){b('walnut',-5.64,.60,z+j*.35,.71,.075,.065);
        b('walnut',-5.86,.33,z+j*.35,.065,.55,.065);b('walnut',-5.38,.33,z+j*.35,.065,.55,.065);}
    }
    // Short gallery partition + slot between living and dining. Large-frame original abstract artwork.
    wallZ(-.02,-6.98,-2.56,'walnut');
    b('stone',-4.76,1.39,.07,2.79,2.62,.08);b('walnut',-4.76,.35,.35,3.16,.38,.55);
    b('ink',-4.76,1.56,.13,1.99,1.09,.065);b('screen',-4.76,1.56,.167,1.94,1.045,.018);
    for(let n=0;n<11;n++)b('oak',-6.78+n*.078,1.38,.065,.045,2.62,.042);
    vase(-5.94,.57,.35,.32,'ceramic');book(-3.5,.57,.31,.3,.13,'moss');
    // Entry console + one framed diptych, facing the open circulation.
    b('walnut',1.38,.81,4.92,.38,.08,1.58);b('oak',1.38,.42,4.32,.20,.75,.095);b('oak',1.38,.42,5.50,.20,.75,.095);
    for(let i=0;i<2;i++){b('bronze',1.625,1.67,4.55+i*.73,.046,1.07,.66);
      b('art'+i,1.596,1.67,4.55+i*.73,.025,.99,.58);}
    vase(1.30,.86,4.77,.31,'ceramic');plant(-6.54,4.97,1.38);
    // Dining: long elliptical oak table, six seats, three differently dropped opaline lamps.
    r('rug',-4.65,.058,-3.34,4.26,.038,3.31);
    r('oak',-4.65,.82,-3.35,2.78,.13,1.05);
    for(const dx of [-.76,.76]){cyl('walnut',-4.65+dx,.44,-3.35,.36,.73);cyl('bronze',-4.65+dx,.08,-3.35,.38,.045);}
    for(const dx of [-.88,0,.88]){chair(-4.65+dx,-4.14,0,true);chair(-4.65+dx,-2.55,Math.PI,true);}
    vase(-4.79,.9,-3.37,.22,'ceramic');cyl('moss',-4.20,.902,-3.30,.27,.025);
    pendant(-5.53,-3.37,2.16,.36);pendant(-4.68,-3.38,2.32,.42);pendant(-3.78,-3.35,2.19,.29);
    const dl=new T.PointLight(0xffd7a9,6.0,7.4,2);dl.position.set(-4.63,2.04,-3.34);dl.name='dining globe spill';floor.add(dl);diningLights.push(dl);
    // Built-in kitchen wall, slatted high cabinet, island with waterfall ends and two counter stools.
    b('walnut',-1.31,.48,-5.45,3.43,.86,.69);b('stone',-1.31,.95,-5.45,3.50,.095,.72);
    b('stone',-1.31,1.34,-5.82,3.47,.67,.065);
    for(let n=0;n<5;n++){b('sage',-2.70+n*.69,1.98,-5.54,.67,.64,.53);
      b('bronze',-2.70+n*.69,1.67,-5.272,.47,.024,.026);}
    b('glow',-1.31,1.655,-5.50,3.40,.017,.024);
    b('ink',-.37,1.013,-5.43,.69,.024,.49);
    for(let dx of [-.16,.16])for(let dz of [-.11,.11])cyl('metal',-.37+dx,1.032,-5.43+dz,.15,.014);
    b('inksoft',-1.95,1.003,-5.44,.53,.021,.34);
    rod('bronze',-2.10,-5.69,1.0,1.29,.025);b('bronze',-2.10,1.29,-5.62,.025,.025,.16);
    b('walnut',-1.21,.51,-3.66,2.20,.88,.80);r('stone',-1.18,.98,-3.66,2.36,.105,.92);
    b('stone',-2.33,.54,-3.66,.077,.82,.88);
    for(let x of [-1.70,-.78]){cyl('walnut',x,.70,-2.85,.38,.08);rod('metal',x,-2.85,.10,.69,.11);cyl('bronze',x,.08,-2.85,.36,.04);}
    obj('vase','cognac',-.72,1.09,-3.65,.33,.14,.33);
    for(let j=0;j<4;j++)s(j%2?'olive':'clay',-.81+(j%2)*.10,1.17+Math.floor(j/2)*.035,-3.67+Math.floor(j/2)*.09,.11,.11,.11);
    plant(-6.82,-5.10,1.0);
    // Both beds face west, toward storage and the bedroom entry; widths measured along Z.
    function bed(z,w,m,primary){
      const xc=5.60,head=6.63;
      r('rug',5.52,.065,z,3.36,.045,w+.64);r('walnut',xc,.26,z,2.18,.37,w+.12);
      r('chalk',xc-.02,.51,z,2.11,.30,w+.025);r('cream',xc-.26,.665,z,1.68,.12,w+.08);
      b('walnut',head+.20,1.16,z,.16,2.20,w+.86);
      r(headboard,head+.09,.96,z,.24,1.08,w+.30);
      for(let j of [-1,1])r('chalk',xc+.69,.73,z+j*w*.24,.41,.17,w*.43,.01*j,0,-.03);
      r(level===1?m:primary?'bedThrow':'spareThrow',xc-.62,.745,z,.47,.047,w+.085);
      {
        const n=primary?.82:.66;
        b('walnut',6.739,1.95,z,.022,.48,n+.07);
        b(primary?'art0':'art1',6.724,1.95,z,.010,.423,n);
      }
      for(let j of [-1,1]){const nz=z+j*(w*.5+.33);
        cyl('walnut',6.32,.29,nz,.40,.47);cyl('stone',6.32,.54,nz,.46,.055);lampside(6.32,nz,.57);}
      if(primary){r('moss',3.74,.48,z,.55,.13,1.36);for(let j of [-1,1])b('walnut',3.74,.26,z+j*.51,.31,.39,.08);}
    }
    bed(4.33,1.73,'moss',true);bed(1.45,1.04,'cognac',false);
    // Fit saw-tooth timber fluting behind the primary bed, small desk in the second bedroom.
    for(let j=0;j<16;j++)b('oak',6.95,1.55,3.05+j*.17,.085,2.65,.056);
    table(3.18,.51,1.43,.48,.77);chair(3.17,1.11,Math.PI);book(3.31,.83,.52,.23,.11,'clay');
    b('stone',3.18,.94,.42,.82,.22,.08);plant(2.38,5.27,.65);
    for(let j=0;j<4;j++){b('walnut',2.44+j*.78,.98,2.56,.75,1.86,.26);b('bronze',2.57+j*.78,1.04,2.414,.018,.32,.024);}
    // Baths: two materially consistent wet rooms. No floor or fixtures in the core void.
    for(const zc of [-4.80,-2.95]){
      b('stone',2.61,.56,zc-.28,.48,.65,.69);r('chalk',2.59,.93,zc-.28,.48,.13,.60);
      r('water',2.55,1.0,zc-.28,.30,.015,.43);b('mirror',2.88,1.62,zc-.28,.035,.80,.62);
      r('ceramic',1.68,.30,zc+.4,.56,.43,.68);r('chalk',1.68,.53,zc+.4,.51,.10,.60);
      r('ceramic',1.68,.72,zc+.66,.49,.42,.16);
      b('inksoft',2.60,.03,zc+.53,.29,.02,.03);rod('bronze',2.78,zc+.35,1.5,2.21,.025);
      b('bronze',2.73,2.21,zc+.35,.15,.035,.035);cyl('inksoft',2.64,2.17,zc+.35,.15,.025);
    }
    if(level===1){vase(-6.15,.57,.35,.21,'cognac');book(-3.79,.57,.30,.26,.12,'sage');}
    theme.decorate?.({b,r,s,cyl,vase,book,plant,level,bedZ:4.33});
    // Render identical material/geometry combinations as instances instead of hundreds of draws.
    for(const [key,arr] of batches){const [kind,finish]=key.split('|');
      const mesh=new T.InstancedMesh(geom[kind],finishes[finish],arr.length);mesh.name=finish+' / '+kind;
      for(let i=0;i<arr.length;i++)mesh.setMatrixAt(i,arr[i]);mesh.instanceMatrix.needsUpdate=true;
      mesh.castShadow=!['glow','paper','edge','mirror','screen','art0','art1'].includes(finish);mesh.receiveShadow=true;
      if(mesh.computeBoundingSphere)mesh.computeBoundingSphere();floor.add(mesh);
    }
    floor.userData.rooms=['living','dining','open kitchen','primary bedroom','second bedroom','bathroom 1','bathroom 2'];
    floor.userData.instanceCount=[...batches.values()].reduce((a,b)=>a+b.length,0);
  }
  for(let level=1;level<=3;level++)fit(level);
  root.userData.presetViews=interiorViews(1);
  root.userData.setNight=(night)=>{const v=typeof night==='number'?night:night?1:0;materials.glow.emissiveIntensity=.52+v*.98;for(const l of diningLights)l.intensity=6+Math.max(0,Math.min(1,v))*19;};
  return root;
}
