// MAHA COMBO — a stone pratu khong with a Lanna-inspired pointed crest.
// x lateral, y elevation above the game ground, z receding into the gate.
// The portal itself never moves; only a clipped emissive volume moves.
(function(root){
'use strict';
const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos;
const W=310,H=298,OX=149,OY=250,SCALE=1.5;
const paintings=[
 {ash:['#8383a0','#5c536f','#3d374f','#272338'],stone:['#b5a5b0','#88728d','#62536e','#413951'],gold:['#ffe8ac','#e4b06d','#9f674e','#603f45'],ink:'#252335',panel:['#47334e','#503756','#2c213b'],light:['#b7a8ff','#85d2ff','#5335b1']},
 {ash:['#a78b72','#796052','#554144','#382936'],stone:['#c1a08a','#9c7368','#74515a','#4d3944'],gold:['#fff0aa','#ecc179','#ae774d','#714b49'],ink:'#332b3d',panel:['#66402e','#79493a','#3d2839'],light:['#ffe8a9','#ffc776','#bd5769']}
];
const INNER=[[-45,25],[-46,45],[-46,75],[-46,104],[-44,122],[-37,139],[-30,149],[-21,155],[-13,166],[-7,176],[0,184]];
const OUTER=[[-72,24],[-75,45],[-75,75],[-74,104],[-75,126],[-64,147],[-53,158],[-39,165],[-26,177],[-13,190],[0,208]];
const mirror=a=>a.concat(a.slice(0,-1).reverse().map(([x,y])=>[-x,y]));
const I=mirror(INNER),O=mirror(OUTER),N=I.length;
const P=(x,y,z=0)=>[x+z*.43,-y-z*.24];
const hash=(a,b=0)=>{const p=Math.imul(a*7919+b*673+413,1103515245);return ((p^(p>>>15))>>>0)/4294967296};
const mix=(a,b,f)=>a+(b-a)*f;
function path(c,pts){c.beginPath();for(let n=0;n<pts.length;n++){const [x,y]=pts[n];if(n)c.lineTo(x,y);else c.moveTo(x,y);}c.closePath();}
function poly(c,pts,l){c.fillStyle=l;path(c,pts);c.fill();}
function surface(c,pts,col){poly(c,pts.map(p=>P(...p)),col);}
function line(c,a,b,col,w=1){c.beginPath();const [x,y]=P(...a),[u,v]=P(...b);c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function stroke(c,p,col,w=1){c.beginPath();for(let n=0;n<p.length;n++){const [x,y]=P(...p[n]);if(n)c.lineTo(x,y);else c.moveTo(x,y);}
 c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function box(c,x,w,z,d,y,h,colors){
 const a=x-w/2,b=x+w/2,Z=z+d,Y=y+h, k=x<0?a:b;
 surface(c,[[k,y,z],[k,y,Z],[k,Y,Z],[k,Y,z]],colors[2]);
 surface(c,[[a,y,z],[b,y,z],[b,Y,z],[a,Y,z]],colors[1]);
 surface(c,[[a,Y,z],[b,Y,z],[b,Y,Z],[a,Y,Z]],colors[0]);
}
function ellipse(c,x,y,rx,ry,col){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();
}
function blur(c,x,y,rx,ry,color,pct=1){
 c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha*=pct;
 const gr=c.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,color);gr.addColorStop(1,'rgba(0,0,0,0)');
 c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore();
}
function diamond(c,x,h,rx,ry,z,col,dark){
 surface(c,[[x-rx,h,z],[x,h-ry,z],[x+rx,h,z],[x,h+ry,z]],dark);
 surface(c,[[x-rx+1,h,z-.1],[x,h-ry+1,z-.1],[x+rx-1,h,z-.1],[x,h+ry-1,z-.1]],col);
}
function glyph(c,x,y,z,side,s,cfg){
 // Knotted lotus: gradated petals and a recessed pointed centre.
 const p=(i,j)=>[x+i*side*s,y+j*s,z];
 surface(c,[p(0,-6),p(-7,-1),p(-9,6),p(-3,4),p(0,10),p(3,4),p(9,6),p(7,-1)],cfg.gold[3]);
 surface(c,[p(0,-5),p(-5,-1),p(-7,4),p(-2,2),p(0,8),p(2,2),p(7,4),p(5,-1)],cfg.gold[1]);
 surface(c,[p(0,-1),p(-2,1),p(0,5),p(2,1)],cfg.gold[0]);
}
function staticBack(c,m){
 ellipse(c,10,-1,114,15,'rgba(17,11,26,.23)');
 blur(c,16,-1,123,17,'rgba(17,11,26,.73)');
 // Footed three-step platform and dark tunnel taper, behind the facade.
 box(c,0,191,-22,49,0,5,m.ash);box(c,0,175,-16,43,5,6,m.stone);
 box(c,0,164,-10,37,11,7,m.ash);box(c,0,154,-5,30,18,7,m.stone);
 const backZ=29, frontZ=-3;
 poly(c,O.map(([x,y])=>P(x,y,backZ)),m.stone[2]);
 for(let k=0;k<N-1;k++){
  const A=O[k],B=O[k+1];
  surface(c,[[...A,frontZ],[...B,frontZ],[...B,backZ],[...A,backZ]],k<N/2?m.stone[1]:m.ash[2]);
  line(c,[...A,backZ],[...B,backZ],k<N/2?m.gold[2]:m.ash[3],2.4);
 }
 // Threshold runs beneath the active plane.
 box(c,0,93,-5,42,17,8,m.ash);
 const grad=c.createLinearGradient(-56,-28,51,-204);
 grad.addColorStop(0,'#1c1829');grad.addColorStop(.5,'#302136');grad.addColorStop(1,'#1a1528');
 poly(c,I.map(([x,y])=>P(x,y,6)),grad);
}
function band(c,from,to,z,m,which){
 for(let k=0;k<N-1;k++){
  const section=which===0?(k%4===1?m.stone[0]:m.stone[k>N/2?1:0]):(k%3===1?m.ash[0]:m.ash[1]);
  surface(c,[[...from[k],z],[...from[k+1],z],[...to[k+1],z],[...to[k],z]],section);
  if(which===0)line(c,[...mixPoint(from[k],to[k],.09),z-.05],[...mixPoint(from[k],to[k],.88),z-.05],m.stone[2],.7);
 }
}
const mixPoint=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f)];
function facade(c,m){
 // The visible lip overlaps the door plane. Surface is segmented around the crown.
 const M=I.map((q,k)=>mixPoint(q,O[k],.70));
 const A=I.map((q,k)=>mixPoint(q,O[k],.27));
 const B=I.map((q,k)=>mixPoint(q,O[k],.09));
 band(c,M,O,-8,m,0);band(c,A,M,-9,m,1);band(c,B,A,-10,m,0);
 const R=I.map((q,k)=>mixPoint(q,O[k],.59));
 stroke(c,O.map(a=>[...a,-8.2]),m.ash[3],2.6);
 stroke(c,M.map(a=>[...a,-8.8]),m.gold[3],3.3);
 stroke(c,R.map(a=>[...a,-9.4]),m.gold[1],2.1);
 stroke(c,A.map(a=>[...a,-10.1]),m.gold[3],2.2);
 stroke(c,B.map(a=>[...a,-10.2]),m.gold[0],1.25);
 stroke(c,I.map(a=>[...a,-10]),m.ash[3],2.2);
 // Porous stone and chisel notches live in the individual voussoirs.
 for(let k=0;k<N-1;k++){
  for(let q=0;q<3;q++){
   const u=hash(k,q)*.42+.17, f=hash(k,q+9)*.72+.12;
   const [x,y]=mixPoint(mixPoint(M[k],M[k+1],u),mixPoint(O[k],O[k+1],u),f);
   line(c,[x,y,-8.3],[x+1+hash(k,q+2)*2,y+(hash(q,k)-.5)*2,-8.3],q%2?m.stone[2]+'aa':m.gold[0]+'62',.82);
  }
  if(k>2&&k<N-4&&k%2===0){
   const [x,y]=mixPoint(R[k],M[k],-.95);
   diamond(c,x,y,2.6,3,-10.4,m.gold[1],m.ash[3]);
  }
 }
 for(const s of [-1,1]){
  const x=s*66;
  // Chamfered grey sandstone columns with carved capitals, gilt bands and two plinth tiers.
  box(c,x,23,-16,17,25,11,m.stone);box(c,x,19,-16,16,36,6,m.gold);
  box(c,x,17,-14,15,42,67,m.ash);
  box(c,x-s*2.3,7,-15.5,7,44,63,m.stone);
  for(let y=48;y<104;y+=8){
   line(c,[x-7,y,-16],[x+7,y,-16],m.ash[3]+'c2',.68);
   line(c,[x+3,y+1,-16],[x+6,y+1,-16],m.gold[0]+'66',.72);
  }
  box(c,x,18,-16,18,107,6,m.gold);box(c,x,24,-17,23,113,10,m.stone);
  box(c,x,25,-16,23,123,5,m.gold);
  box(c,s*79,13,-12,16,24,9,m.ash);box(c,s*79,10,-11,15,33,17,m.stone);
  glyph(c,x,77,-17,s,.69,m);glyph(c,s*68,132,-12,s,.63,m);glyph(c,s*34,169,-10,s,.52,m);
  // Outer Thai flame scroll: rising from capital to a thin curved spike.
  const pts=[[s*59,136],[s*71,143],[s*77,154],[s*75,169],[s*83,180],[s*81,164],[s*85,157],[s*81,146],[s*72,137]];
  surface(c,pts.map(a=>[...a,-2]),m.gold[3]);
  stroke(c,[[s*62,139,-2.3],[s*72,146,-2.3],[s*78,156,-2.3],[s*78,168,-2.3],[s*83,180,-2.3]],m.gold[1],1.5);
 }
 // Pointed finial with a narrow silhouette and crown gem.
 box(c,0,24,-13,14,183,9,m.gold);
 surface(c,[[-16,194,-13],[-14,201,-13],[-9,205,-13],[-6,216,-13],[-2,221,-13],[0,232,-13],[3,224,-13],[8,216,-13],[10,206,-13],[16,198,-13],[16,193,-13]],m.gold[3]);
 surface(c,[[-14,195,-14],[-7,204,-14],[-5,214,-14],[0,227,-14],[4,216,-14],[9,204,-14],[14,196,-14],[5,197,-14],[0,194,-14],[-6,197,-14]],m.gold[1]);
 stroke(c,[[-11,196,-14],[0,208,-14],[0,227,-14]],m.gold[0],1.65);
 diamond(c,0,190,6.7,7,-15,'#9677a6',m.ash[3]);
 diamond(c,-.6,191,2.8,3.1,-15,'#d8b6d7',m.gold[2]);
 // Threshold caps in front of the jambs, with visible thick blocks and stair seams.
 for(const s of [-1,1]){box(c,s*73,28,-23,23,0,5,m.stone);box(c,s*73,25,-17,18,5,8,m.ash);
  box(c,s*71,21,-12,17,13,6,m.stone);}
 for(let k=-3;k<=3;k++){
  line(c,[k*16,2,-23],[k*16,0,-22],m.ash[3],.7);
  line(c,[k*15,5,-16],[k*15,8,-11],m.stone[2],.7);
 }
 // Brass threshold is between the two pillars and underneath the interior animation.
 box(c,0,84,-14,9,18,2,m.gold);
}
function door(c,m){
 c.save();path(c,I.map(a=>P(...a,3)));c.clip(); // inset two-leaf wooden gates
 const g=c.createLinearGradient(-50,-95,52,-95);g.addColorStop(0,m.panel[2]);g.addColorStop(.43,m.panel[1]);g.addColorStop(.51,m.panel[2]);g.addColorStop(1,m.panel[0]);
 c.fillStyle=g;c.fillRect(-59,-204,118,179);
 for(let x=-39;x<=47;x+=12)line(c,[x,25,2],[x,185,2],m.ash[3],1.25);
 for(let y of [59,132]){
  box(c,0,102,1,3,y,5,m.ash);
  for(let i=-2;i<=2;i++)diamond(c,i*17,y+2.5,.98,1.2,.5,m.gold[0],m.gold[3]);
 }
 for(const s of [-1,1]){diamond(c,s*18,93,6,10,0,m.stone[2],m.ash[3]);glyph(c,s*22,103,-.2,s,.57,m);}
 const [cx,cy]=P(0,94,0);ellipse(c,cx,cy,12,10,m.ash[3]);ellipse(c,cx,cy,10.2,8.3,m.gold[2]);ellipse(c,cx,cy,7,5.5,m.gold[3]);
 surface(c,[[-1,92,-.5],[-2.2,88,-.5],[2.2,88,-.5],[1,92,-.5],[2,95,-.5],[0,97,-.5],[-2,95,-.5]],'#1b142a');
 c.restore();
}
function magic(c,m,t,low,town){
 const z=2,outline=I.map(a=>P(...a,z));
 c.save();path(c,outline);c.clip();
 // Saturated edge and a dark glowing depth behind the vertical streaks.
 const gr=c.createLinearGradient(0,-190,0,-25);gr.addColorStop(0,town?'#332348':'#171932');
 gr.addColorStop(.45,town?'#79445f':'#343788');gr.addColorStop(.84,town?'#e29f79':'#6c82bc');gr.addColorStop(1,town?'#f1c192':'#aa95c8');
 c.fillStyle=gr;c.fillRect(-52,-204,107,180);
 const glow=c.createRadialGradient(1,-104,4,1,-104,79);
 glow.addColorStop(0,town?'rgba(255,222,165,.76)':'rgba(189,220,255,.79)');
 glow.addColorStop(.4,town?'rgba(255,177,106,.20)':'rgba(178,149,250,.31)');
 glow.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=glow;c.fillRect(-56,-202,114,189);
 const n=low?3:6,strokeGrad=c.createLinearGradient(0,-167,0,-38);
 strokeGrad.addColorStop(0,'rgba(255,255,255,0)');strokeGrad.addColorStop(.40,m.light[0]+'b8');strokeGrad.addColorStop(.67,m.light[1]+'9b');strokeGrad.addColorStop(1,'rgba(255,255,255,0)');
 c.strokeStyle=strokeGrad;
 for(let k=0;k<n;k++){
  const speed=low?0:t*(.56+k*.04),phase=k*.77+speed,x=-35+k*(70/(n-1)),bend=sin(phase)*12;
  c.lineWidth=k%2?1.7:2.6;c.beginPath();c.moveTo(x+cos(phase)*6,-37);
  c.bezierCurveTo(x+20+bend,-86,x-21+bend,-133,x+sin(phase)*9,-178);c.stroke();
 }
 if(!low){
  for(let j=0;j<20;j++){
   const p=(hash(j+17)+t*(.065+hash(j,6)*.055))%1,y=-35-p*160,x=(hash(j,9)*72-36)*(1-p*.5)+sin(j+t*1.9)*6;
   const a=sin(p*Math.PI)*(.38+hash(j,4)*.56);
   ellipse(c,x,y,hash(j,7)*1.15+.45,.7,m.light[j%2]+Math.round(a*255).toString(16).padStart(2,'0'));
  }
 }
 c.restore();
 // A soft pool remains visibly attached to the sill, not painted under distant geometry.
 if(!low)blur(c,1,-2,53,10,town?'rgba(255,194,131,.48)':'rgba(163,167,240,.48)',.86+.12*sin(t*1.55));
}
const CACHE=new Map();
function newCanvas(){
 if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(Math.ceil(W*SCALE),Math.ceil(H*SCALE));
 if(root.document?.createElement){const c=root.document.createElement('canvas');c.width=Math.ceil(W*SCALE);c.height=Math.ceil(H*SCALE);return c;}
 return null;
}
function bake(fn,m){
 const c=newCanvas();if(!c)return null;const g=c.getContext('2d');if(!g)return null;
 g.setTransform(SCALE,0,0,SCALE,OX*SCALE,OY*SCALE);g.lineJoin='round';g.lineCap='round';fn(g,m);return c;
}
function bakeScene(k,m){
 if(CACHE.has(k))return CACHE.get(k);
 const data={back:bake(staticBack,m),front:bake(facade,m),closed:null,still:null};
 if(data.back&&data.front)CACHE.set(k,data);
 return data;
}
function repaint(ctx,im,fn,m){if(im)ctx.drawImage(im,-OX,-OY,W,H);else fn(ctx,m);}
function interiorStroke(ctx,m,a){
 ctx.save();ctx.globalAlpha*=a;stroke(ctx,I.slice(1,-1).map(p=>[...p,-10.1]),m.light[0],1.35);ctx.restore();
}
function draw(ctx,{x=0,ground=470,t=0,open=false,town=false,low=false}={}){
 const m=paintings[town?1:0],b=bakeScene(town,m);
 ctx.save();ctx.translate(x,ground);ctx.lineJoin='round';ctx.lineCap='round';
 if(!open||low){
  const flavor=open?'still':'closed';
  function still(g){
   repaint(g,b.back,staticBack,m);
   if(open)magic(g,m,0,true,town);else door(g,m);
   repaint(g,b.front,facade,m);
   if(open)interiorStroke(g,m,.28);
  }
  if(!b[flavor]&&b.back&&b.front)b[flavor]=bake(still,m);
  repaint(ctx,b[flavor],still,m);
 }else{
  repaint(ctx,b.back,staticBack,m);
  magic(ctx,m,t,false,town);
  repaint(ctx,b.front,facade,m);
  interiorStroke(ctx,m,.35+.12*sin(t*1.7));
 }
 ctx.restore();
}
const api={draw,project:P};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.MahaPortal3D=api;
})(typeof globalThis==='object'?globalThis:this);
