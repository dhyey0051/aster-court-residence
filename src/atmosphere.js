// The original 99 Miles sky palette and cloud/sun shader, adapted to the
// camera-relative Aster Court viewer and its shorter distance scale.
// No external dependencies; software uses the same equations and color output.
const W=1152,H=288,PI=Math.PI,TAU=PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
function fade(a,b,v){const f=clamp((v-a)/(b-a));return f*f*(3-2*f);}
const rgb=n=>[n>>16&255,n>>8&255,n&255];
const linear=v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};
const lrgb=n=>rgb(n).map(linear);
const nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);};
const fract=x=>x-Math.floor(x);
const unpack=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const warmSky=(name,zenith,mid,horizon,ground,sun,dir,size,lit,shade,cover,fog,stars,moon)=>
 ({name,zenith:lrgb(zenith),mid:lrgb(mid),horizon:lrgb(horizon),ground:lrgb(ground),sun:lrgb(sun),
 // The old facade's forward world axis is -Z; Aster Court is +Z.
 dir:nrm([-dir[0],dir[1],-dir[2]]),size,lit:lrgb(lit),shade:lrgb(shade),cover,fog,stars,moon});
const themes=[
 warmSky('Dawn',0x265496,0x8697c2,0xffae82,0x887672,0xffc694,[.76,.21,-.61],.9997,0xffe2c4,0x7682a6,.46,0xe6b599,0,0),
 warmSky('Day',0x1a5cb3,0x569ee0,0xcbe7f7,0x88a2b0,0xfff4df,[-.58,.64,.50],.99976,0xffffff,0xa5bacf,.42,0xcde3f0,0,0),
 warmSky('Sunset',0x1e3875,0x7a5c8f,0xff9f59,0x664e48,0xffae61,[-.78,.16,-.60],.99964,0xffcb8c,0x5c5373,.50,0xe69f73,.08,0),
 warmSky('Night',0x040917,0x0d1b38,0x1f365e,0x101829,0x9ec0f5,[.48,.54,-.69],.99968,0x3b537a,0x10182b,.34,0x172642,1,1),
];
for(const th of themes){
 // The source fragment emits its RGB directly. The ground/fog renderer expects
 // display RGB. Sample the source horizon accordingly so distance never ends in a rectangle.
 const f=rgb(th.fog),h=th.horizon.map(x=>x*255);
 th.mist=unpack(h,f,.61);
}
const schedule=[[0,3],[5.2,3],[7,0],[10.2,1],[15,1],[18.5,2],[21.8,3],[24,3]];
export function skyPhase(hr){
 hr=(hr%24+24)%24;
 for(let i=1;i<schedule.length;i++)if(hr<=schedule[i][0]){
  const [s,a]=schedule[i-1],[e,b]=schedule[i],t=a===b?0:fade(s,e,hr);
  return {a,b,t,mist:unpack(themes[a].mist,themes[b].mist,t)};
 }
 return {a:3,b:3,t:0,mist:themes[3].mist.slice()};
}
const shader=`

uniform vec3 uMist;
uniform vec3 uZenith;
uniform vec3 uMidSky;
uniform vec3 uHorizon;
uniform vec3 uGroundFade;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uCloudLit;
uniform vec3 uCloudShadow;
uniform float uSunSize;
uniform float uCloudCover;
uniform float uStarAmt;
uniform float uMoonAmt;
varying vec3 vDir;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

void main() {
  vec3 dir = normalize(vDir);
  float y = dir.y;
  float up = max(y, 0.0);

  float tMid = smoothstep(0.0, 0.32, up);
  float tZen = smoothstep(0.18, 0.86, up);
  vec3 col = mix(uHorizon, uMidSky, tMid);
  col = mix(col, uZenith, tZen);

  float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
  float mieWide = pow(sunCos, 5.0) * (1.0 - 0.55 * up);
  float mieTight = pow(sunCos, 42.0);
  col += uSunColor * (mieWide * (0.26 - 0.16 * uMoonAmt) + mieTight * (0.48 - 0.28 * uMoonAmt));

  float mist = pow(1.0 - up, 8.0);
  col = mix(col, uHorizon, mist * 0.45);

  if (uStarAmt > 0.01 && y > 0.05) {
    vec3 cell = floor(dir * 300.0);
    float rnd = hash31(cell);
    if (rnd > 0.9915) {
      vec3 cdir = normalize((cell + 0.5) / 300.0);
      float d = length(dir - cdir) * 300.0;
      float star = (1.0 - smoothstep(0.04, 0.42, d)) * ((rnd - 0.9915) / 0.0085);
      col += vec3(0.88, 0.93, 1.0) * star * uStarAmt * smoothstep(0.06, 0.34, y) * 1.35;
    }
  }

  float disc = smoothstep(uSunSize - 0.0002, uSunSize + 0.00008, dot(dir, normalize(uSunDir)));
  if (uMoonAmt > 0.5) {
    col = mix(col, vec3(1.25, 1.32, 1.45), disc * 0.96);
  } else {
    col += uSunColor * disc * 3.8;
  }

  if (y > 0.015) {
    vec2 uv = dir.xz / (y + 0.19) * 1.15;
    float warp = fbm(uv * 0.65 + vec2(3.2, -1.7));
    float base = fbm(uv * 1.05 + warp * 0.55 + vec2(11.4, 5.9));
    float detail = fbm(uv * 2.5 - vec2(4.1, 8.3));
    float density = smoothstep(1.0 - uCloudCover - 0.13, 1.0 - uCloudCover + 0.31, base * 0.78 + detail * 0.22);
    float horizonFade = smoothstep(0.015, 0.16, y);
    density *= horizonFade * 0.88;

    vec2 sunStep = uSunDir.xz / max(uSunDir.y + 0.25, 0.25) * 0.14;
    float sampleTowardsSun = fbm((uv + sunStep) * 1.05 + warp * 0.55 + vec2(11.4, 5.9));
    float lightShade = clamp(0.56 + (base - sampleTowardsSun) * 2.8 + pow(sunCos, 6.0) * 0.45, 0.0, 1.0);
    vec3 cloudCol = mix(uCloudShadow, uCloudLit, lightShade);
    cloudCol = mix(cloudCol, uHorizon, mist * 0.4);
    col = mix(col, cloudCol, density);
  }

  // Fade through the actual haze color, not the sharp blue boundary of the old site.
  float under = smoothstep(-0.015, 0.05, -y);
  col = mix(col, mix(uMist, uGroundFade, smoothstep(0.0, 0.35, -y)), under);
  col = mix(col, uMist, 0.46 * (1.0 - smoothstep(0.0, 0.14, abs(y))));

  gl_FragColor = vec4(col, 1.0);
}

`;

function hash21(x,y){
  x=fract(x*234.34);y=fract(y*435.345);
  const sum=x*(x+34.23)+y*(y+34.23);
  return fract((x+sum)*(y+sum));
}
function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  return mix(mix(hash21(a,b),hash21(a+1,b),u),mix(hash21(a,b+1),hash21(a+1,b+1),u),v);
}
function fbm(x,y){
  let s=0,a=.5;for(let i=0;i<5;i++){
    s+=a*noise(x,y);const xo=(.8*x-.6*y)*2.03+17.1;y=(.6*x+.8*y)*2.03+31.7;x=xo;a*=.5;
  }
  return s;
}
function hash31(x,y,z){
  x=fract(x*.1031);y=fract(y*.1031);z=fract(z*.1031);
  const sum=x*(y+33.33)+y*(z+33.33)+z*(x+33.33);
  return fract((x+y+2*sum)*(z+sum));
}
const imgs=[];
function getImage(index){
  if(imgs[index])return imgs[index];
  const th=themes[index],img=new Uint8Array(W*H*4),mistColor=th.mist.map(x=>x/255);
  const angles=Array.from({length:W},(_,i)=>((i+.5)/W-.5)*TAU);
  const sx=angles.map(a=>Math.sin(a)),cz=angles.map(a=>Math.cos(a));
  const sunStep=.14/Math.max(th.dir[1]+.25,.25),s0=th.dir[0]*sunStep,s1=th.dir[2]*sunStep;
  for(let j=0;j<H;j++){
    const alt=((j+.5)/H-.5)*PI,y=Math.sin(alt),cy=Math.cos(alt),up=Math.max(y,0);
    const mid=fade(0,.32,up),zen=fade(.18,.86,up),fog=(1-up)**8*.45;
    const halfHaze=.46*(1-fade(0,.14,Math.abs(y))),under=fade(-.015,.05,-y),ground=fade(0,.35,-y);
    const horizonFade=fade(.015,.16,y)*.88,above=y>.015,uvScale=1.15/(y+.19);
    for(let i=0;i<W;i++){
      const x=sx[i]*cy,z=cz[i]*cy,k=(j*W+i)*4;
      const sdot=x*th.dir[0]+y*th.dir[1]+z*th.dir[2],sun=Math.max(sdot,0);
      const mie=sun**5*(1-.55*up)*(.26-.16*th.moon)+sun**42*(.48-.28*th.moon);
      const disk=fade(th.size-.0002,th.size+.00008,sdot);let star=0,den=0,shade=0;
      if(th.stars>.01&&y>.05){
        const xx=Math.floor(x*300),yy=Math.floor(y*300),zz=Math.floor(z*300),r=hash31(xx,yy,zz);
        if(r>.9915){
          const cx=xx+.5,Cy=yy+.5,cz=zz+.5,L=Math.hypot(cx,Cy,cz)||1;
          const d=Math.hypot(x-cx/L,y-Cy/L,z-cz/L)*300;
          star=fade(.42,.04,d)*(r-.9915)/.0085*th.stars*fade(.06,.34,y)*1.35;
        }
      }
      if(above){
        const u=x*uvScale,v=z*uvScale,warp=fbm(u*.65+3.2,v*.65-1.7)*.55;
        const b=fbm(u*1.05+warp+11.4,v*1.05+warp+5.9);
        const n=fbm(u*2.5-4.1,v*2.5-8.3);den=fade(.87-th.cover,1.31-th.cover,b*.78+n*.22)*horizonFade;
        if(den>.0001){const toward=fbm((u+s0)*1.05+warp+11.4,(v+s1)*1.05+warp+5.9);
          shade=clamp(.56+(b-toward)*2.8+sun**6*.45);}
      }
      for(let m=0;m<3;m++){
        let q=mix(mix(th.horizon[m],th.mid[m],mid),th.zenith[m],zen);
        q=mix(q+th.sun[m]*mie,th.horizon[m],fog)+[.88,.93,1][m]*star;
        if(th.moon>.5)q=mix(q,[1.25,1.32,1.45][m],disk*.96);
        else q+=th.sun[m]*disk*3.8;
        if(den>0)q=mix(q,mix(mix(th.shade[m],th.lit[m],shade),th.horizon[m],fog/.45*.4),den);
        q=mix(q,mix(mistColor[m],th.ground[m],ground),under);
        img[k+m]=Math.round(clamp(mix(q,mistColor[m],halfHaze))*255);
      }
      img[k+3]=255;
    }
  }
  return imgs[index]=img;
}

export function createAtmosphere(T,scene){
  const uniforms={pInv:{value:new T.Matrix4()},world:{value:new T.Matrix4()},isOrtho:{value:0}};
  const vectors={uZenith:'zenith',uMidSky:'mid',uHorizon:'horizon',uGroundFade:'ground',uSunDir:'dir',
    uSunColor:'sun',uCloudLit:'lit',uCloudShadow:'shade'};
  const values={uSunSize:'size',uCloudCover:'cover',uStarAmt:'stars',uMoonAmt:'moon'};
  for(const k in vectors)uniforms[k]={value:new T.Vector3()};
  for(const k in values)uniforms[k]={value:0};
  uniforms.uMist={value:new T.Vector3()};
  const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,fog:false,
    vertexShader:`
      uniform mat4 pInv;uniform mat4 world;uniform int isOrtho;varying vec3 vDir;
      void main(){vec4 ray=pInv*vec4(position.xy,1.0,1.0);
      vDir=mat3(world)*(isOrtho==1?vec3(0.0,0.0,-1.0):ray.xyz);
      gl_Position=vec4(position.xy,.99998,1.0);}
    `,fragmentShader:shader});
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),material);
  sky.name='99 Miles atmosphere';sky.frustumCulled=false;sky.renderOrder=-100000;scene.add(sky);
  let current=skyPhase(13),cut=false,software=false,key='',mapping=null;
  function setTime(hr,isCut=false){
    cut=isCut;current=skyPhase(hr);
    const {a,b,t,mist}=current;
    for(const k in vectors)uniforms[k].value.fromArray(unpack(themes[a][vectors[k]],themes[b][vectors[k]],t));
    uniforms.uSunDir.value.normalize();
    for(const k in values)uniforms[k].value=mix(themes[a][values[k]],themes[b][values[k]],t);
    uniforms.uMist.value.fromArray(mist.map(x=>x/255));
    sky.visible=!cut&&!software;
    if(!cut&&scene.fog)scene.fog.color.setRGB(...mist.map(x=>x/255),T.SRGBColorSpace);
  }
  function updateCamera(cam,webgl){
    if(webgl!==undefined)software=!webgl;
    sky.visible=!cut&&!software;if(!sky.visible||!cam)return;
    cam.updateMatrixWorld(true);uniforms.pInv.value.copy(cam.projectionMatrixInverse);
    uniforms.world.value.copy(cam.matrixWorld);uniforms.isOrtho.value=cam.isOrthographicCamera?1:0;
  }
  // Rasterize a low-resolution angular lookup, then interpolate at framebuffer
  // resolution. Only orientation or lens changes recalculate the angular map.
  function paintAtmosphere(pixels,w,h,cam){
    software=true;sky.visible=false;if(cut||!cam||!w||!h)return false;
    const e=cam.matrixWorld.elements,p=cam.projectionMatrixInverse.elements;
    const cell=3,nx=Math.ceil(w/cell)+1,ny=Math.ceil(h/cell)+1;
    const orientation=[w,h,p[0],p[5],p[8],p[9],p[14],e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10],cam.isOrthographicCamera?1:0].map(x=>Math.round(x*1e5)).join(',');
    const len=nx*ny;
    if(key!==orientation){
      key=orientation;mapping={i0:new Int32Array(len),i1:new Int32Array(len),fx:new Float32Array(len),fy:new Float32Array(len),colors:new Float32Array(len*3)};
      const {i0,i1,fx,fy}=mapping;
      for(let yy=0;yy<ny;yy++)for(let xx=0;xx<nx;xx++){
        const ox=2*xx*cell/w-1,oy=1-2*yy*cell/h,ortho=cam.isOrthographicCamera;
        const a=ortho?0:p[0]*ox+p[4]*oy+p[8]+p[12],
          b=ortho?0:p[1]*ox+p[5]*oy+p[9]+p[13],c=ortho?-1:p[2]*ox+p[6]*oy+p[10]+p[14];
        const x=e[0]*a+e[4]*b+e[8]*c,y=e[1]*a+e[5]*b+e[9]*c,cZ=e[2]*a+e[6]*b+e[10]*c;
        const mag=Math.hypot(x,y,cZ)||1;
        const lon=(Math.atan2(x,cZ)/TAU+.5)*W-.5;const lat=clamp((Math.asin(clamp(y/mag,-1,1))/PI+.5)*H-.5,0,H-1);
        const u=Math.floor(lon),v=Math.floor(lat),ax=(u+W)%W,bx=(ax+1)%W,idx=yy*nx+xx;
        i0[idx]=(v*W+ax)*4;i1[idx]=(v*W+bx)*4;fx[idx]=lon-u;fy[idx]=lat-v;
      }
    }
    const {i0,i1,fx,fy,colors}=mapping,t=current.t===1?0:current.t,texA=getImage(current.t===1?current.b:current.a),texB=t>0?getImage(current.b):texA;
    for(let j=0;j<len;j++){
      const a=i0[j],b=i1[j],s=fx[j],r=fy[j],row=r>0?W*4:0;
      for(let c=0;c<3;c++){
        const first=mix(mix(texA[a+c],texA[b+c],s),mix(texA[a+row+c],texA[b+row+c],s),r);
        const second=t>0?mix(mix(texB[a+c],texB[b+c],s),mix(texB[a+row+c],texB[b+row+c],s),r):first;
        colors[j*3+c]=mix(first,second,t);
      }
    }
    for(let y=0;y<h;y++){
      const cy=(y/cell)|0,fy0=(y%cell)/cell;let k=y*w*4;
      for(let x=0;x<w;x++){
        const i=(cy*nx+((x/cell)|0))*3,j=i+nx*3,f=(x%cell)/cell;
        pixels[k++]=mix(mix(colors[i],colors[i+3],f),mix(colors[j],colors[j+3],f),fy0);
        pixels[k++]=mix(mix(colors[i+1],colors[i+4],f),mix(colors[j+1],colors[j+4],f),fy0);
        pixels[k++]=mix(mix(colors[i+2],colors[i+5],f),mix(colors[j+2],colors[j+5],f),fy0);
        pixels[k++]=255;
      }
    }
    return true;
  }
  scene.userData.paintAtmosphere=paintAtmosphere;setTime(13);
  return {setTime,updateCamera,paintAtmosphere,mesh:sky};
}
