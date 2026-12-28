/* Residence 03 — pale ash, mineral blue and brushed champagne.
 * The furnishings and tour paths stay where they were. This profile is specific
 * to L3: graphic wool borders, an indigo accent, and two original coastal studies.
 */
const grain=(seed)=>{
  const f=Math.sin(seed*153.213+17.9)*18673.911;
  return f-Math.floor(f);
};
function fibres(ctx,n,amount=550){
  for(let j=0;j<amount;j++){
    const w=grain(j+33),x=grain(j+1351)*n,y=grain(j+14801)*n;
    ctx.fillStyle=w<.38?'rgba(38,55,58,.11)':w>.73?'rgba(241,236,213,.34)':'rgba(255,247,231,.20)';
    ctx.fillRect(x,y,Math.max(.75,n*(.004+w*.009)),Math.max(.7,n*.0039));
  }
}
function scaled(ctx,n,paint){
  ctx.save();ctx.scale(n/256,n/256);
  try{paint(ctx);}finally{ctx.restore();}
}
function drawRug(ctx,n){
  ctx.fillStyle='#ded8c8';ctx.fillRect(0,0,n,n);
  scaled(ctx,n,k=>{
    // Wide ivory field with repeated restrained edge lanes, not an allover tint.
    k.fillStyle='#bcc7c1';k.fillRect(7,7,242,242);
    k.fillStyle='#5d7880';k.fillRect(13,13,230,230);
    k.fillStyle='#c6d0c7';k.fillRect(18,18,220,220);
    k.fillStyle='#e7deca';k.fillRect(24,24,208,208);
    k.fillStyle='#d4d7c8';k.fillRect(30,30,196,196);
    k.fillStyle='#e7e2d1';k.fillRect(34,34,188,188);
    k.fillStyle='rgba(119,141,140,.24)';
    for(let a=41;a<221;a+=9){
      k.fillRect(a,35,.75,186);k.fillRect(35,a,186,.64);
    }
    // Selvedge dashes and sculpted corner ladder pattern.
    k.fillStyle='#e6dcc3';
    for(let j=15;j<241;j+=6){
      for(const y of [14.5,240.5])k.fillRect(j,y,2.6,1.7);
      for(const x of [14.5,240.5])k.fillRect(x,j,1.7,2.6);
    }
    k.fillStyle='#829995';
    for(const [x,z,sgn] of [[37,38,1],[219,38,-1],[37,218,1],[219,218,-1]]){
      for(let i=0;i<4;i++){
        k.fillRect(x+sgn*(i*3.4)-(sgn<0?4:0),z-1.5+i*2.6,3.1,1.45);
      }
    }
  });
  fibres(ctx,n,840);
}
function drawThrow(ctx,n,guest=false){
  const p=guest?['#a7bcba','#d4d7bd','#567884','#edf0d6']:['#456477','#677f8a','#95a9a9','#e1ddbe'];
  ctx.fillStyle=p[0];ctx.fillRect(0,0,n,n);
  scaled(ctx,n,k=>{
    k.fillStyle=p[1];k.fillRect(0,12,256,5);k.fillRect(0,236,256,6);
    k.fillStyle=p[3];k.fillRect(0,20,256,1.6);k.fillRect(0,230,256,1.6);
    // Contrasting elongated handwoven diamonds along the indigo runner.
    for(let z=42;z<=216;z+=29)for(let x=-6;x<=256;x+=58){
      const a=x+(((z-42)/29)%2===1?27:0);
      k.fillStyle=p[2];k.beginPath();k.moveTo(a-25,z);k.lineTo(a,z-3.9);k.lineTo(a+25,z);k.lineTo(a,z+3.9);k.closePath();k.fill();
      k.fillStyle=p[3];k.fillRect(a-4,z-.8,8,1.6);
    }
    k.fillStyle='rgba(250,247,230,.20)';
    for(let i=0;i<43;i++)k.fillRect(i*6,0,1,11);
    for(let i=0;i<43;i++)k.fillRect(i*6,245,1,11);
  });
  fibres(ctx,n,680);
}
function drawArt(ctx,n,alternate=false){
  ctx.fillStyle=alternate?'#e7dfc9':'#e8e5d7';ctx.fillRect(0,0,n,n);
  scaled(ctx,n,k=>{
    // Numbered coastal studies: no borrowed imagery or text.
    k.fillStyle='#f4efe0';k.fillRect(17,17,222,222);
    k.fillStyle='#e4d5b7';k.beginPath();k.arc(alternate?161:181,alternate?71:67,alternate?28:23,0,Math.PI*2);k.fill();
    k.fillStyle='#c0cbc7';k.beginPath();k.moveTo(38,123);k.bezierCurveTo(75,83,136,110,212,88);
    k.lineTo(212,209);k.lineTo(38,209);k.closePath();k.fill();
    k.fillStyle='#8ea5a6';k.beginPath();k.moveTo(38,148);k.bezierCurveTo(89,175,139,103,212,115);
    k.lineTo(212,210);k.lineTo(38,210);k.closePath();k.fill();
    k.fillStyle=alternate?'#658a89':'#426577';k.beginPath();k.moveTo(38,175);k.bezierCurveTo(74,192,125,160,212,154);
    k.lineTo(212,210);k.lineTo(38,210);k.closePath();k.fill();
    k.fillStyle='#e7d5af';k.beginPath();k.moveTo(38,193);k.bezierCurveTo(93,185,126,208,212,178);
    k.lineTo(212,210);k.lineTo(38,210);k.closePath();k.fill();
    k.strokeStyle='rgba(249,247,225,.78)';k.lineWidth=1.05;
    for(let i=0;i<5;i++){
      k.beginPath();k.moveTo(71+i*7,184-i*2.3);
      k.bezierCurveTo(110+i*6,190-i*2.4,144,167-i*2.3,188+i*2,167-i*1.24);k.stroke();
    }
    k.fillStyle='#7a827b';
    for(let i=0;i<7;i++)k.fillRect(164+i*5,221,2.6,i===6?4:1.2);
  });
  fibres(ctx,n,740);
}
function decorate({b,r,cyl,vase,book}){
  // Accent panel left of the media slab. It sits on the existing partition face,
  // clear of the TV, furniture, terrace route and door swing.
  b('bronze',-6.45,1.88,.104,.59,.87,.038);
  b('art1',-6.45,1.88,.129,.536,.814,.009);
  // One long slate-blue lumbar cushion between the two existing loose pillows.
  r('moss',-3.53,.81,3.765,.70,.245,.156,-.03,0,-.105);
  r('cream',-3.53,.878,3.85,.41,.026,.025,-.03,0,-.105);
  // Low pottery and bound folio, safely inside the coffee table's circular top.
  cyl('bronze',-3.86,.441,2.37,.25,.021);
  cyl('sage',-3.86,.460,2.37,.193,.019);
  // Wolven bolster and notebook on the existing primary suite bench.
  r('cognac',3.74,.578,4.62,.40,.065,.38,.03);
  r('chalk',3.74,.622,4.62,.31,.023,.29,.03);
  book(3.72,.542,4.08,.22,-.08,'walnut');
  // Porcelain seed vessel on the dining table, away from pendant footprints.
  vase(-4.46,.886,-3.61,.245,'inksoft');
}
export const levelStyle={
  label:'Pale ash & mineral blue',
  floorLabel:'limed ash',
  ground:'#cbc3b4',
  planks:[219,213,202],
  tone:{
    walnut:0xd0c6b8,oak:0xffefda,cream:0xe9e4d7,sofa:0xe8e5da,headboard:0x9aaeb1,
    moss:0x648391,ivory:0xece8dd,rug:0xd9dace,cognac:0x658397,clay:0x8aa19c,
    sage:0xabbab2,plaster:0xf0ede5,drape:0xe8e8dc,bronze:0xb6a17d,
    ceramic:0xd7ddda,inksoft:0x40596a,chalk:0xf1eee2,
  },
  drawRug,drawThrow,drawArt,decorate,
};
