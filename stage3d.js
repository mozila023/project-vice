// MAHA COMBO stage geometry. World axes: x along the stage; y up;
// z away from the player. The combat plane remains z=0 and projects to ground.
(function(root){
'use strict';
const themes={
 bg:{sky:['#342345','#623856','#d98a70'],fog:'#6e394d',tile:['#986449','#9b6950','#9f6c52','#905b4b','#a97455'],grout:'#68424a',lip:['#7a4339','#543040','#311e33'],trim:'#e6a76d',base:-155,back:440,kind:'temple'},
 bg_forest:{sky:['#102536','#174157','#44786a'],fog:'#22435a',tile:['#676b53','#725e4d','#766b56','#615746','#807258'],grout:'#363e3d',lip:['#4a4e3f','#343b38','#262e2d'],trim:'#94a67f',base:-173,back:450,kind:'forest'},
 bg_ruins:{sky:['#2e1c2c','#7f332b','#db7353'],fog:'#693e44',tile:['#785447','#805a46','#896147','#704a40','#94654d'],grout:'#503637',lip:['#6a493a','#483137','#2e222e'],trim:'#e29d68',base:-152,back:430,kind:'ruins'},
 bg_sky:{sky:['#323e73','#727abb','#bfc2ec'],fog:'#868cbd',tile:['#ae9dca','#baafd5','#d1b9d6','#c8b1d0','#b8acd6'],grout:'#877fae',lip:['#e0c698','#aa7579','#655781'],trim:'#ffe0a1',base:-125,back:410,kind:'sky'},
 town:{sky:['#282548','#493355','#9e6157'],fog:'#624150',tile:['#865343','#98614a','#70453e','#8d5845','#9f674d'],grout:'#473043',lip:['#805039','#593540','#342435'],trim:'#d3a168',base:-158,back:425,kind:'town'}
};
const TAU=Math.PI*2;
const sin=Math.sin, cos=Math.cos;
const hash=(i,s=0)=>{const h=Math.imul(i*2971+(s+13)*7591,1103515245);return ((h^(h>>>15))>>>0)/4294967296};
const variant=(a,i,s)=>a[Math.floor(hash(i,s)*a.length)];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function project(x,y,z,view){
 const q=view.f/(view.f+z);
 return [view.mid+(x-view.camera)*q,view.hor+(view.ground-view.hor-y)*q,q];
}
function draw(ctx,o={}){
 const w=o.width||960,h=o.height||540,ground=o.ground||470,t=o.t||0,cam=o.camX||0,worldW=o.worldW||4200;
 const key=Object.hasOwn(themes,o.key)?o.key:'bg',m=themes[key],low=!!o.low,kind=m.kind,far=m.back;
 const v={f:990,mid:w/2,camera:cam+w/2,hor:h*.46,ground};
 const $=(x,y,z)=>project(x,y,z,v);
 function poly(ps,c){
  if(!ps.length)return;
  ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(ps[0][0],ps[0][1]);
  for(let i=1;i<ps.length;i++)ctx.lineTo(ps[i][0],ps[i][1]);ctx.closePath();ctx.fill();
 }
 function quad(a,b,c,d,col){poly([$(...a),$(...b),$(...c),$(...d)],col);}
 function line(a,b,col,size=1){
  const A=$(...a),B=$(...b);ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.strokeStyle=col;ctx.lineWidth=size*(A[2]+B[2])/2;ctx.stroke();
 }
 function flat(x0,x1,z0,z1,y,col){quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],col);}
 function front(x0,x1,z,y0,y1,col){quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],col);}
 function box(x,z,y,w,d,height,c){
  const u=x-w/2,b=x+w/2,zz=z-d/2,far=z+d/2,top=y+height;
  const f=x>=v.camera?u:b;
  quad([f,y,zz],[f,y,far],[f,top,far],[f,top,zz],c[2]||c[1]);
  front(u,b,zz,y,top,c[1]);flat(u,b,zz,far,top,c[0]);
 }
 function tube(x,z,y,h0,rb,rt,colors,n=6){
  const bot=[],top=[],visible=[];
  for(let i=0;i<n;i++){
   const a=(i+.5)*TAU/n;
   bot.push([x+cos(a)*rb,y,z+sin(a)*rb]);top.push([x+cos(a)*rt,y+h0,z+sin(a)*rt]);
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,mid=(i+1)*TAU/n;
   if(cos(mid)*(v.camera-x)-sin(mid)*z>=-50)visible.push([i,j,Math.max(bot[i][2],bot[j][2]),(i%3)]);
  }
  visible.sort((a,b)=>b[2]-a[2]);for(const [i,j,,c] of visible)quad(bot[i],bot[j],top[j],top[i],colors[c]||colors[1]);
  poly(top.map(a=>$(...a)),colors[0]);
 }
 function soft(x,y,rx,ry,col,alpha=1){
  if(rx<=0||ry<=0)return;
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
  const gr=ctx.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');
  ctx.globalAlpha*=alpha;ctx.fillStyle=gr;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 function backdrop(){
  const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,m.sky[0]);grad.addColorStop(.55,m.sky[1]);grad.addColorStop(1,m.sky[2]);
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  const im=o.image,iw=im&&(im.naturalWidth||im.width),ih=im&&(im.naturalHeight||im.height);
  if(iw&&ih&&im.complete!==false){
   // Keep the illustrated skyline, not the flat old ground baked into the painted image.
   const sw=iw*.88,ph=h*.76,a=clamp(cam/Math.max(1,worldW-w),0,1);
   ctx.drawImage(im,(iw-sw)*a,0,sw,ih*.728,0,0,w,ph);
  }else{
   const moon=kind==='ruins'?'#ed9361':'#f3d9bb';
   ctx.fillStyle=moon;ctx.beginPath();ctx.arc(w*.72-cam*.025,h*.18,32,0,TAU);ctx.fill();
   for(let d=0;d<3;d++){
    const ps=[[0,h*.8]],bx=cam*(.023+d*.04)/85,i0=Math.floor(bx);
    for(let k=0;k<w/80+3;k++)ps.push([(k-bx+i0)*85,h*(.45+d*.045)-hash(k+i0,d)*72]);
    ps.push([w,h*.8]);poly(ps,[m.sky[1],m.fog,m.sky[0]][d]);
   }
  }
  const mist=ctx.createLinearGradient(0,h*.57,0,h*.78);mist.addColorStop(0,'rgba(0,0,0,0)');mist.addColorStop(.44,m.fog+'48');mist.addColorStop(1,m.fog+'ff');
  ctx.fillStyle=mist;ctx.fillRect(0,h*.57,w,h*.21);
  if(kind==='sky'&&!low){
   for(let i=0;i<9;i++){
    const x=((i*141+cam*.12+t*(7+i%3))%(w+180)+w+180)%(w+180)-90;
    soft(x,h*.71+hash(i)*72,100+hash(i,7)*65,13+hash(i,5)*20,'rgba(224,214,254,.54)');
   }
  }
 }
 function deck(){
  const near=m.base, _r=(v.camera-w*.9),_l=(v.camera+w*.9), rows=kind==='town'?[far,290,185,85,1,-82,near]:[far,306,195,100,12,-71,near];
  const step=kind==='town'?152:kind==='sky'?173:kind==='forest'?101:123;
  const bound=(w*.65)*(1+far/v.f)+160,from=Math.floor((v.camera-bound)/step)-1,to=Math.ceil((v.camera+bound)/step)+1;
  const edgeY=$(0,0,near)[1];
  if(kind==='sky'){
   const voidGrad=ctx.createLinearGradient(0,edgeY-2,0,h);voidGrad.addColorStop(0,'#555185');voidGrad.addColorStop(1,'#8884b2');
   ctx.fillStyle=voidGrad;ctx.fillRect(0,edgeY-2,w,h-edgeY+2);
   if(!low)for(let j=0;j<7;j++){
    const x=((j*185+t*12+cam*.17)%(w+180)+w+180)%(w+180)-90;
    soft(x,h-4+(j%2)*5,100+hash(j,3)*68,21,'rgba(221,204,250,.68)');
   }
  }else{ctx.fillStyle=m.lip[2];ctx.fillRect(0,edgeY-1,w,h-edgeY+1);}
  flat(_r,_l,near,far,0,m.grout);
  for(let r=0;r<rows.length-1;r++){
   const back=rows[r],frontZ=rows[r+1];
   for(let c=from;c<=to;c++){
    const a=(c+((r%2)*.5))*step,b=a+step;
    if($(b,0,back)[0]<-8||$(a,0,back)[0]>w+8)continue;
    const v0=hash(c,r+9),color=variant(m.tile,c,r);
    const gap=kind==='town'?2.9:kind==='forest'?4:2.2;
    flat(a+gap/2,b-gap/2,frontZ+gap/2,back-gap/2,0,color);
    line([a+5,0,back-2.7],[b-5,0,back-2.7],m.trim+(kind==='sky'?'aa':'55'),1.2);
    if(!low){
     const lip=back-frontZ,key0=a+v0*28;
     if(kind==='town'){
      for(let j=1;j<=3;j++){
       const z=frontZ+j*lip/4+(hash(c,r*11+j)-.5)*7;
       line([a+8,0,z],[b-7,0,z+1],j%2?'#602e354d':'#e4a37142',1);
      }
      if(v0>.68){const px=a+step*.6,pz=frontZ+lip*.6;flat(px-9,px+10,pz-4,pz+4,0,'#46293570');flat(px-3,px+4,pz-2,pz+2,0,'#dda16b50');}
     }else if(kind==='sky'){
      const s=a+step/2,k=frontZ+lip/2;
      quad([s-10,0,k],[s,0,k-11],[s+10,0,k],[s,0,k+11],'#edca8aae');
      quad([s-5,0,k],[s,0,k-6],[s+5,0,k],[s,0,k+6],'#8f729e');
      line([a+11,0,k+lip*.31],[b-9,0,k+lip*.31],'#f8e3bf63',1);
     }else{
      for(let j=0;j<2;j++){
       const x=key0+13+hash(c,r*17+j)*(step-50),z=frontZ+lip*(.24+j*.33);
       const dx=hash(c,r+j+19)*18+8;
       quad([x,0,z],[x+dx,0,z+2],[x+dx*.8,0,z+6],[x-1,0,z+3],j?'#f1bb9052':'#392d3a51');
      }
      if(v0>.52){
       const x=key0+12,d=step*.39,z=frontZ+lip*.4;
       line([x,0,frontZ+3],[x+7,0,z],m.grout,1.2);
       line([x+7,0,z],[x+d,0,z-8],m.grout,1.2);
       if(kind==='forest'||kind==='ruins')flat(x+3,x+19,z-2,z+2,0,kind==='forest'?'#87944f7c':'#89905a5c');
      }
     }
    }
   }
  }
  const backY=$(0,0,far)[1],shade=ctx.createLinearGradient(0,backY,0,edgeY);
  shade.addColorStop(0,kind==='sky'?'#fff0d42e':'#281d5654');shade.addColorStop(.47,kind==='sky'?'#ffeed126':'#e2ab6020');
  shade.addColorStop(.76,'rgba(0,0,0,0)');shade.addColorStop(1,kind==='sky'?'#5f426343':'#20182757');
  ctx.fillStyle=shade;ctx.fillRect(0,backY+.5,w,Math.max(0,edgeY-backY-1));
  if(!low&&['sky','temple'].includes(kind)){
   for(let c=Math.floor((v.camera-w*.65)/610);c<=Math.ceil((v.camera+w*.65)/610);c++){
    const x=c*610+230,z=143,r=30;
    // A set of recessed four-petal marks, stamped directly on the X/Z surface.
    quad([x-r,0,z],[x,0,z-r],[x+r,0,z],[x,0,z+r],'#f1c47a7a');
    quad([x-r+4,0,z],[x,0,z-r+4],[x+r-4,0,z],[x,0,z+r-4],kind==='sky'?'#978abcb5':'#6f464bbb');
    for(let n=0;n<4;n++){
     const a=n*TAU/4,petal=(s,p)=>[x+cos(a)*s-sin(a)*p,0,z+sin(a)*s+cos(a)*p];
     quad(petal(3,0),petal(12,-4),petal(22,0),petal(12,4),'#ffe2a6b5');
    }
   }
  }
  // Inlaid rails at front and back join the raised deck lip with real extruded sides.
  const band=kind==='forest'?14:8;
  flat(_r,_l,near,near+band,1,m.lip[0]);flat(_r,_l,far-band,far,1,m.lip[0]);
  if(kind==='sky'||kind==='temple'){
   line([_r,1,near+band],[_l,1,near+band],m.trim,1.6);
   line([_r,1,far-band],[_l,1,far-band],m.trim,1.6);
  }
  for(let c=Math.floor(_r/step);c<=Math.ceil(_l/step);c++){
   const x=c*step;
   if($(x+step,0,near)[0]<-8||$(x,0,near)[0]>w+8)continue;
   front(x+1,x+step-2,near,0,kind==='sky'?-9:-15,m.lip[0]);
   front(x+1,x+step-2,near,kind==='sky'?-9:-15,kind==='sky'?-18:-36,m.lip[1]);
   front(x+1,x+step-2,near,kind==='sky'?-18:-36,kind==='sky'?-24:-63,m.lip[2]);
   line([x+2,-2,near],[x+step-2,-2,near],m.trim+'8f',1.4);
   if(kind==='sky'||kind==='town'){
    const A=$(x+step/2,kind==='sky'?-14:-27,near);ctx.fillStyle=m.trim+'d0';ctx.fillRect(A[0]-5*A[2],A[1],10*A[2],2*A[2]);
   }
  }
  const fg=ctx.createLinearGradient(0,h*.89,0,h);fg.addColorStop(0,'rgba(15,14,31,0)');fg.addColorStop(1,kind==='sky'?'#43376848':'#20182780');
  ctx.fillStyle=fg;ctx.fillRect(0,h*.89,w,h*.11);
 }
 function lamp(x,z,unit=1,bright='255,175,82',style='stone',phase=0){
  const dark=style==='sky'?['#eadfcf','#b6a2c0','#9383ad']:style==='wood'?['#91543c','#694438','#492e35']:['#988276','#6d5456','#543e47'];
  const gold=style==='sky'?['#ffe9a2','#d3a260','#a97755']:['#d19659','#9a6747','#7b4e41'];
  const a=$(x,1,z);if(a[0]<-74||a[0]>w+74)return;
  if(!low)soft(a[0],a[1]+2,42*a[2]*unit,11*a[2]*unit,'rgba(25,15,29,.54)');
  box(x,z,0,30*unit,29*unit,5*unit,dark);box(x,z,5*unit,22*unit,21*unit,5*unit,gold);
  box(x,z,10*unit,15*unit,14*unit,32*unit,dark);box(x,z,42*unit,23*unit,21*unit,5*unit,gold);
  box(x,z,47*unit,25*unit,22*unit,21*unit,dark);
  front(x-8*unit,x+8*unit,z-11.3*unit,50*unit,65*unit,`rgb(${bright})`);
  front(x-1*unit,x+1*unit,z-11.5*unit,50*unit,65*unit,gold[1]);
  box(x,z,68*unit,30*unit,26*unit,4*unit,gold);tube(x,z,72*unit,10*unit,14*unit,4*unit,gold,4);
  const p=$(x,58*unit,z-13*unit),r=unit*p[2]*(36+4*sin(t*3+phase));
  if(!low){ctx.save();ctx.globalCompositeOperation='screen';soft(p[0],p[1],r,r,`rgba(${bright},.45)`);
    soft(a[0],a[1]-2,r*1.46,r*.34,`rgba(${bright},.17)`);ctx.restore();}
 }
 function rail(c0,c1,span,z,sky){
  const face=sky?['#dabf98','#ad8b87','#827190']:['#ad7b68','#80555c','#694050'];
  const gold=sky?['#ffe8a8','#d5aa76','#af825e']:['#dea970','#a7725b','#694050'];
  const a=c0*span,b=c1*span;
  front(a,b,z+1,0,11,face[1]);flat(a,b,z+1,z+22,11,face[0]);
  for(let j=c0;j<=c1;j++){
   const x=j*span, y=sky?50:39;
   box(x,z,0,sky?22:18,24,13,face);box(x,z,13,12,16,y-13,face);
   if(j<c1)for(let q=1;q<5;q++){
    const tx=x+q*span/5;
    if(!low&&sky){
     tube(tx,z,10,9,4,2.5,gold,4);
     tube(tx,z,19,17,2.5,3.6,face,4);
     tube(tx,z,36,9,3.6,4.1,gold,4);
    }else box(tx,z,8,4,8,y-9,face);
   }
   box(x,z,y,22,23,5,gold);
  }
  const y=sky?46:35;front(a,b,z-9,y,y+4,gold[1]);flat(a,b,z-9,z+11,y+4,gold[0]);
 }
 function bamboo(x,z,j,small=false){
  const n=small?3:5, palette=['#638452','#436c55','#355750','#8da46d'];
  for(let q=0;q<n;q++){
   const xx=x+q*12-24, height=(small?53:113)+hash(j,q)*53, lean=(hash(j,q+4)-.47)*38, thick=3+hash(j,q+9)*5;
   const A=$(xx,0,z);
   ctx.lineCap='round';line([xx,0,z],[xx+lean,height,z+2],palette[(q+1)%3],thick+2.5);
   line([xx-1,3,z-1],[xx+lean-.9,height,z+1],palette[q%3],thick*.6);
   for(let b=1;b<=4;b++){
    const k=b/5;
    line([xx+lean*k-2,height*k,z-1],[xx+lean*k+2,height*k+1,z-1],'#a6ac636f',2.2);
   }
   if(!low&&q%2===0){
    for(let k=0;k<4;k++){
     const f=.51+k*.13, dir=k%2?-1:1, sy=sin(t*1.6+q+j)*4;
     quad([xx+lean*f,height*f,z],[xx+lean*f+dir*16,height*f+14+sy,z],[xx+lean*f+dir*(35-k*2),height*f+4+sy,z],[xx+lean*f+dir*13,height*f+5,z],palette[(q+k)%4]);
    }
   }
   ctx.lineCap='butt';
   if(q===0&&!low)soft(A[0],A[1],27*A[2],8*A[2],'rgba(12,24,22,.68)');
  }
 }
 function stone(x,z,y,j,kind='ruins'){
  const c=kind==='forest'?['#8e9a72','#626b53','#404c42']:['#a28871','#786159','#5a4850'];
  const w0=13+hash(j)*20,d=12+hash(j,2)*12,h0=8+hash(j,4)*16;
  tube(x,z,y,h0,w0*.47,d*.43,c,6);
 }
 function ruins(x,z,j){
  const c=['#ac8c72','#816757','#624a4d'],b=['#958b67','#6d6553','#504547'];
  box(x,z,0,77,57,10,c);box(x,z,10,63,45,8,b);
  const v0=hash(j,6),height=v0>.44?85:46;
  for(let k=0;k<height-6;k+=11)box(x+(hash(j,k+7)-.5)*5,z,18+k,38+(k===0?8:0),35,10.3,k%22===0?b:c);
  if(v0>.72){box(x,z,18+height-8,48,42,10,c);box(x-24,z+28,17,25,28,54,b);}
  for(let a=0;a<3;a++)stone(x+(a-1)*44,z-19+hash(j,a)*21,0,j*5+a);
 }
 function pavilion(x,z,j,town){
  const wood=['#a47662','#785051','#503b4a'],rim=['#dfb27c','#9b6754','#775450'],roof=town?['#724252','#96585a','#523742']:['#985a54','#bb775e','#684856'];
  const wb=town?96:83;
  box(x,z,0,wb+17,57,10,wood);box(x,z,10,wb,42,7,rim);
  box(x,z+12,17,wb-10,14,59,wood);
  for(let a of [-1,1]){
   box(x+a*wb*.41,z-16,17,5,6,61,rim);
   box(x+a*wb*.41,z+17,17,5,6,61,wood);
  }
  const x1=x-wb*.6,x2=x+wb*.6,y=80;
  const ridge=town?115:126,zb=z+32,zf=z-32;
  quad([x1,y-3,zb],[x,ridge,zb],[x,ridge,zf],[x1,y-3,zf],roof[1]);
  quad([x,ridge,zb],[x2,y-3,zb],[x2,y-3,zf],[x,ridge,zf],roof[0]);
  poly([$(x1,y-3,zf),$(x,ridge,zf),$(x2,y-3,zf)],roof[2]);
  line([x1,y-3,zf],[x,ridge,zf],'#edbb82',2);line([x2,y-3,zf],[x,ridge,zf],'#edbb82',2);
  if(!low)for(let q=0;q<4;q++){
   const a=zf+(q+1)*11;
   line([x1+2,y-2,a],[x,ridge,a],rim[1],1);
   line([x2-2,y-2,a],[x,ridge,a],rim[1],1);
  }
  lamp(x+(j%2?-1:1)*19,z-23,.55,'255,178,93','wood',j);
 }
 function scene(){
  const a=Math.floor((v.camera-w)/300),b=Math.ceil((v.camera+w)/300);
  const farDecor=far+108;
  // Silhouettes remain further away than the unity-scale gameplay plane.
  for(let j=a;j<=b;j++){
   const x=j*300+hash(j,6)*98,a0=$(x,0,farDecor)[0];
   if(a0<-130||a0>w+130)continue;
   if(kind==='forest'){bamboo(x,farDecor,j);if(j%2===0)bamboo(x+86,farDecor-39,j+32,true);}
   else if(kind==='ruins'){ruins(x,farDecor,j);}
   else if(kind==='town'){if(j%2===0||hash(j,72)>.42)pavilion(x,farDecor,j,true);}
   else if(kind==='temple'){if(j%3===0)pavilion(x,farDecor,j,false);}
   else if(j%3===0)lamp(x,farDecor,.70,'255,223,171','sky',j);
  }
  deck();
  if(kind==='temple'||kind==='sky'){
   rail(Math.floor((v.camera-w)/144),Math.ceil((v.camera+w)/144),144,far-15,kind==='sky');
  }else if(kind==='town'){
   const r=['#95664c','#734b46','#513b41'];for(let j=a*2;j<=b*2;j++)box(j*150,far-19,0,7,11,35,r);
   front(a*300,b*300,far-28,29,34,r[1]);
  }
  for(let j=a;j<=b;j++){
   const x=j*300+(kind==='sky'?75:152),a0=$(x,0,far-65)[0];
   if(a0<-160||a0>w+90)continue;
   if(kind==='forest'){bamboo(x+105,far-72,j+6,true);stone(x+33,far-54,0,j,'forest');
    if(j%2===0)lamp(x-26,far-85,1,'202,216,128','stone',j);}
   else if(kind==='ruins'){stone(x-56,far-80,0,j+6);if(j%2===0)lamp(x+35,far-72,.76,'255,155,82','stone',j);}
   else if(kind==='sky'){lamp(x,far-50,1.11,'255,228,170','sky',j);}
   else lamp(x,far-64,1.04,'255,173,83',kind==='town'?'wood':'stone',j);
  }
 }
 ctx.save();ctx.lineJoin='round';ctx.imageSmoothingEnabled=true;
 backdrop();scene();ctx.restore();
}
const moduleAPI={draw,project};
if(typeof module==='object'&&module.exports)module.exports=moduleAPI;
else root.MahaStage3D=moduleAPI;
})(typeof globalThis==='object'?globalThis:this);
