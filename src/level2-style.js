/**
 * Residence 2 / Ember. All tones use the shared apartment geometry; the
 * textile and graphic tile designs below are authored for this residence only.
 */
const colors=Object.freeze({
  charcoal:'#30291f', walnut:'#493527', umber:'#704735', tobacco:'#90563e',
  brick:'#a65c44', copper:'#bc7656', wheat:'#dbbe91', flax:'#e8d5b7',
  pale:'#d8c4a3', forest:'#4e5540', olive:'#717855', sage:'#939b74',
});
const rng=(x)=>{
  let k=Math.imul((x+147)^(x<<10),2246822519);
  k=Math.imul(k^(k>>>17),3266489917);
  return ((k^(k>>>15))>>>0)/4294967295;
};
function rect(k,col,x,y,w,h){k.fillStyle=col;k.fillRect(x,y,w,h);}
function design(k,n,fn){k.save();k.scale(n/100,n/100);fn(k);k.restore();}
function yarn(k,n,seed,strength=.10){
  for(let i=0;i<n*11;i++){
    const x=rng(i*3+seed)*n,y=rng(i*3+seed+1)*n;
    const hi=i%3===0,a=(.17+.83*rng(i*3+seed+2))*strength;
    k.fillStyle=hi?'rgba(255,243,211,'+a+')':'rgba(41,29,17,'+a+')';
    k.fillRect(x,y,1.25+rng(i+seed)*2.0,i%2?.72:1.09);
  }
}
function stepped(k,x,y,r,c){
  k.fillStyle=c;
  k.beginPath();k.moveTo(x-r,y);k.lineTo(x-r*.62,y-r*.20);
  k.lineTo(x-r*.33,y-r*.20);k.lineTo(x-r*.33,y-r*.41);k.lineTo(x,y-r*.62);
  k.lineTo(x+r*.33,y-r*.41);k.lineTo(x+r*.33,y-r*.20);
  k.lineTo(x+r*.62,y-r*.20);k.lineTo(x+r,y);k.lineTo(x+r*.62,y+r*.20);
  k.lineTo(x+r*.33,y+r*.20);k.lineTo(x+r*.33,y+r*.41);k.lineTo(x,y+r*.62);
  k.lineTo(x-r*.33,y+r*.41);k.lineTo(x-r*.33,y+r*.20);k.lineTo(x-r*.62,y+r*.20);
  k.closePath();k.fill();
}
function edge(k,col,m,w=.7){
  rect(k,col,m,m,100-2*m,w);rect(k,col,m,100-m-w,100-2*m,w);
  rect(k,col,m,m,w,100-2*m);rect(k,col,100-m-w,m,w,100-2*m);
}
function ellipse(k,col,cx,cy,rx,ry,angle=0){
  k.fillStyle=col;k.beginPath();k.ellipse(cx,cy,rx,ry,angle,0,Math.PI*2);k.fill();
}
export const levelStyle=Object.freeze({
  label:'Ember Residence',
  floorLabel:'Smoked walnut parquet',
  ground:'#825638',
  planks:[124,83,53],
  tone:Object.freeze({
    walnut:0x5d4135, oak:0xb48963, cream:0xe1c5a5, sofa:0x7f8661,
    headboard:0xa47455, moss:0x72794f,
    cognac:0xa46146, ivory:0xd2ad8b, rug:0xa67b58,
    clay:0xb4775e, sage:0x819070, plaster:0xcdb89f,
    drape:0xd6c0a1, bronze:0xac784c, stone:0xe2c9a8,
  }),
  // Quiet field and a slightly offset kilim motif read from the eye-level
  // living/bedroom shots without overwhelming the rest of the furnishings.
  drawRug(k,n){
    design(k,n,c=>{
      rect(c,colors.charcoal,0,0,100,100);
      rect(c,colors.tobacco,3,3,94,94);
      rect(c,colors.umber,8.8,8.8,82.4,82.4);
      rect(c,colors.brick,10.2,10.2,79.6,79.6);
      rect(c,colors.tobacco,15.8,15.8,68.4,68.4);
      for(const [m,col,w] of [[2.0,colors.wheat,.7],[4.8,colors.wheat,.82],[6.4,colors.olive,1.3],[12.8,colors.wheat,.62],[14.55,colors.olive,.69],[16.7,colors.copper,.48]])edge(c,col,m,w);
      for(const cy of [34.5,50.0,65.5]){
        stepped(c,50,cy,18.5,colors.umber);
        stepped(c,50,cy,14.2,colors.olive);
        stepped(c,50,cy,8.8,colors.wheat);
        stepped(c,50,cy,5.7,colors.tobacco);
      }
      for(const x of [24,76]){
        for(const y of [27,43,57,73]){
          stepped(c,x,y,3.2,colors.umber);stepped(c,x,y,1.65,colors.wheat);
        }
        rect(c,colors.copper,x-.23,22,.46,56);
      }
      for(let i=0;i<26;i++){
        const p=23+i*2.05;
        rect(c,colors.flax,p,8.32,.57,.5);rect(c,colors.flax,p,91.14,.57,.5);
      }
    });
    yarn(k,n,139,.18);
  },
  drawThrow(k,n,guest=false){
    design(k,n,c=>{
      const base=guest?colors.forest:colors.tobacco;
      const rib=guest?colors.sage:colors.copper;
      rect(c,base,0,0,100,100);
      for(let i=0;i<24;i++){
        const y=1+i*4.12;
        c.fillStyle=guest?'rgba(208,204,155,.14)':'rgba(228,155,116,.19)';
        c.fillRect(0,y,100,.91);
        c.fillStyle='rgba(55,37,29,.17)';
        c.fillRect(0,y+1.32,100,.67);
      }
      for(const side of [0,1]){
        const y=side?93.8:3.9;
        rect(c,colors.charcoal,0,y-.8,100,.68);
        rect(c,rib,0,y,100,1.36);
        rect(c,colors.wheat,0,y+1.64,100,.54);
        rect(c,rib,0,y+2.32,100,.68);
        for(let x=2;x<99;x+=3.6)rect(c,colors.wheat,x,y+3.15,.60,.60);
      }
    });
    yarn(k,n,guest?313:202,.17);
  },
  drawArt(k,n,alternate=false){
    design(k,n,c=>{
      rect(c,colors.flax,0,0,100,100);
      rect(c,colors.pale,8.2,8.2,83.6,83.6);
      if(alternate){
        rect(c,colors.umber,22,31,56,39);
        ellipse(c,colors.copper,62,43,13.8,23.5,.18);
        ellipse(c,colors.forest,37,56,17.4,21.5,-.26);
        rect(c,colors.wheat,20,61.7,59.5,2.0);
        rect(c,colors.charcoal,32,26.5,37,2.1);
        ellipse(c,colors.wheat,59,31.5,7.4,7.5);
      }else{
        ellipse(c,colors.brick,40,43.5,21,27.5,-.26);
        rect(c,colors.umber,31,45,38,29.8);
        ellipse(c,colors.olive,60.8,58,16.6,23,.29);
        ellipse(c,colors.wheat,50,31.5,11.3,12.4);
        rect(c,colors.charcoal,26,69.2,46.7,2.2);
        rect(c,colors.flax,32,77.1,36.5,1.04);
      }
      rect(c,colors.umber,33.5,84.3,32.0,.47);
    });
    yarn(k,n,alternate?712:622,.10);
  },
  decorate({b,r,s,cyl,vase,book}){
    // Low bronze table lantern and a separate curated object on the existing
    // lounge table/console. Their full footprint stays on those two supports.
    cyl('bronze',-3.87,.440,1.821,.220,.020);
    cyl('walnut',-3.87,.491,1.821,.136,.086);
    cyl('glow',-3.87,.538,1.821,.088,.022);
    b('bronze',-3.87,.554,1.821,.116,.013,.109);
    cyl('bronze',-5.24,.554,.352,.408,.037);
    s('clay',-5.30,.622,.352,.115,.107,.099,0,0,.25);
    s('olive',-5.12,.607,.340,.127,.084,.084);
    vase(-4.96,.558,.352,.117,'ceramic');
    book(1.33,.852,5.19,.205,.12,'clay');
    r('cognac',1.31,.896,5.203,.090,.025,.078,.16);
  },
});

