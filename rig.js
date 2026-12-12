/* MAHA COMBO: articulated cut-out rigs using the original character art.
 * Each cut is authored in source-image percentages: [bone, parent, pivot, polygon].
 * Bones are absolute rest pivots; animation is added in local joint space.
 * No requests, external runtimes or per-frame pixel reads. */
(function(root){
'use strict';
const defs={
 sword:['h_run0',124,148,.49,[
  ['rearLeg','root',61,72,[50,71,70,68,100,73,100,100,59,100,57,81]],
  ['leadLeg','root',34,73,[31,68,52,72,46,89,32,100,0,100,0,87,23,78]],
  ['cape','chest',40,34,[0,22,35,25,43,29,44,39,35,49,26,56,0,65]],
  ['head','chest',53,42,[18,0,80,0,80,28,71,37,63,45,53,45,46,41,39,36,33,32]],
  ['weapon','leadArm',48,66,[43,59,57,58,100,48,100,72,62,76,47,73]],
  ['leadArm','chest',39,46,[33,44,43,43,50,54,55,64,49,71,37,70,25,64,28,58,33,53]]
 ]],
 shaman:['m_run0',109,157,.53,[
  ['rearLeg','root',62,89,[55,88,73,89,83,100,55,100]],
  ['leadLeg','root',43,89,[34,89,54,89,54,100,28,100]],
  ['cape','chest',32,52,[3,32,35,34,45,50,44,64,34,75,23,87,0,87]],
  ['head','chest',52,44,[12,0,78,0,81,29,73,41,61,47,48,45,38,45,25,48,8,50,0,38,12,22]],
  ['weapon','rearArm',82,55,[76,20,100,16,100,100,78,100,78,66,73,58,75,43]],
  ['rearArm','chest',62,55,[60,50,69,52,76,50,84,52,83,60,70,63,59,62]],
  ['leadArm','chest',44,52,[42,46,52,46,54,53,47,64,44,72,32,73,31,64,38,56]]
 ]],
 archer:['a_run0',107,151,.53,[
  ['rearLeg','root',69,81,[63,79,76,78,91,100,62,100,58,89]],
  ['leadLeg','root',44,81,[36,78,54,79,59,100,24,100,29,87]],
  ['cape','chest',35,65,[28,61,42,60,43,65,25,81,3,86,0,79,10,70]],
  ['head','chest',59,44,[0,0,79,0,85,24,81,38,69,46,53,46,48,40,37,37,27,30,0,41]],
  ['weapon','rearArm',78,67,[83,30,100,24,100,78,83,80,77,73,80,60,76,59]],
  ['rearArm','chest',66,52,[62,49,72,49,77,58,85,67,86,72,76,75,69,68,65,59]],
  ['leadArm','chest',43,52,[38,46,53,45,53,51,47,57,48,66,45,70,32,72,31,62,34,55]]
 ]],
 ghost:['g0',76,73,.50,[
  ['cape','chest',60,77,[41,77,55,70,70,64,100,60,100,100,48,100,42,91]],
  ['leadArm','chest',17,73,[0,63,23,63,28,79,16,87,0,86]],
  ['rearArm','chest',55,72,[48,63,65,64,73,74,60,88,47,84]],
  ['head','chest',45,70,[0,0,100,0,100,48,76,62,66,70,54,68,46,76,29,77,22,69,9,69,0,64]]
 ]],
 skel:['s0',103,118,.68,[
  ['rearLeg','root',82,78,[78,74,100,73,100,100,77,100,77,86]],
  ['leadLeg','root',59,79,[49,74,72,74,76,90,70,100,42,100,43,84]],
  ['head','chest',65,54,[36,0,100,0,100,47,90,53,73,52,64,58,50,60,45,57,45,48,37,40]],
  ['leadArm','chest',62,58,[52,53,69,53,75,60,70,67,45,68,40,63,48,60]],
  ['rearArm','chest',76,58,[70,53,93,50,100,62,91,72,75,71,72,66]],
  ['weapon','leadArm',53,66,[0,57,33,59,50,61,62,65,74,66,75,69,100,69,100,79,78,77,66,72,52,71,37,80,20,83,0,72]]
 ]],
 bird:['b0',85,90,.50,[
  ['cape','chest',58,66,[51,64,100,58,100,100,48,100,48,84]],
  ['rearArm','chest',51,46,[14,16,30,6,52,0,65,11,60,35,52,53,45,59,35,49]],
  ['leadArm','chest',61,52,[50,42,61,29,66,0,100,0,100,51,84,68,70,71,56,66,48,61]],
  ['head','chest',39,55,[0,15,39,14,43,28,57,30,46,43,41,57,31,67,0,67]],
  ['leadLeg','root',40,71,[34,69,48,71,52,87,31,88,28,77]],
 ]],
 yak:['y0',111,143,.50,[
  ['rearLeg','root',73,79,[66,75,87,75,100,97,100,100,66,100,61,86]],
  ['leadLeg','root',38,78,[30,76,47,76,52,86,44,100,14,100,16,90,27,83]],
  ['weapon','leadArm',24,47,[0,40,20,37,37,38,51,28,67,16,100,12,100,41,81,47,65,51,48,48,33,53,6,58,0,56]],
  ['head','chest',51,49,[27,0,79,0,83,24,77,39,66,48,52,49,41,47,32,49,24,37]],
  ['leadArm','chest',38,47,[26,36,40,37,47,46,41,58,19,62,7,56,8,44]],
  ['rearArm','chest',70,46,[64,37,78,37,95,45,100,67,96,83,81,81,70,70,69,57]]
 ]],
 golem:['o0',133,173,.50,[
  ['rearLeg','root',73,81,[62,78,82,77,100,87,100,100,62,100,57,90]],
  ['leadLeg','root',34,81,[24,75,43,75,49,82,42,92,36,100,5,100,4,92,17,83]],
  ['weapon','leadArm',21,48,[0,42,18,40,34,36,62,24,71,11,100,7,100,41,88,44,68,44,40,51,23,57,0,58]],
  ['head','chest',48,51,[23,0,72,0,76,24,70,39,63,50,46,53,29,49,21,40]],
  ['leadArm','chest',38,48,[25,35,42,39,46,48,38,59,16,65,2,56,2,45]],
  ['rearArm','chest',68,45,[62,38,74,33,90,41,100,54,100,78,90,84,73,78,67,65,70,56]]
 ]],
 npc_s:['npc_s',94.37,150,.51,[
  ['rearLeg','root',66,83,[58,82,82,82,100,100,59,100,53,94]],
  ['leadLeg','root',35,83,[25,81,46,81,46,92,42,100,12,100,9,94]],
  ['weapon','leadArm',32,42,[0,10,39,5,46,22,38,31,45,45,32,51,24,41,19,35,0,35]],
  ['head','chest',55,39,[39,0,85,0,87,19,82,30,74,36,65,39,55,37,47,34,39,30,32,36,30,28]],
  ['leadArm','chest',38,43,[28,31,40,30,49,38,47,46,38,53,10,56,1,49,8,39,20,37]],
  ['rearArm','chest',78,42,[73,34,90,36,100,48,100,61,87,67,77,64,75,57,70,49]]
 ]],
 npc_m:['npc_m',102.04,150,.52,[
  ['rearLeg','root',68,85,[59,83,79,82,88,95,94,100,57,100,53,93]],
  ['leadLeg','root',32,85,[19,82,44,80,52,93,47,100,13,100,8,97]],
  ['head','chest',59,37,[31,0,85,0,89,21,83,30,70,38,48,40,41,35,33,34]],
  ['leadArm','chest',28,43,[6,24,27,20,35,22,34,33,31,46,25,53,7,54,1,46,0,35]],
  ['rearArm','chest',76,45,[73,39,94,35,100,42,100,59,91,65,83,70,72,63,67,58,72,50]]
 ]],
 npc_r:['npc_r',110.5,150,.53,[
  ['rearLeg','root',68,86,[58,86,79,88,94,100,59,100,55,94]],
  ['leadLeg','root',41,85,[29,84,51,84,54,100,25,100,24,94]],
  ['weapon','leadArm',20,44,[0,8,28,7,32,22,23,30,26,40,29,46,27,61,30,100,15,100,14,65,10,51,4,42,0,33]],
  ['head','chest',50,46,[28,0,79,0,84,20,78,29,65,35,53,46,39,50,30,44,31,35,21,34,28,20]],
  ['leadArm','chest',34,48,[31,39,39,42,45,49,40,60,29,61,17,54,13,43,19,38,28,42]],
  ['rearArm','chest',73,46,[68,41,80,41,85,36,100,32,100,47,89,55,82,62,74,62,69,59]]
 ]]
};
const precache=new Map(), unit=100;
const drawOrder=['rearLeg','leadLeg','cape','head','weapon','rearArm','leadArm'];
const indexOrder=Object.fromEntries(drawOrder.map((s,i)=>[s,i]));
const imageOK=im=>im&&im.complete&&im.naturalWidth>0;
function bake(id,images){
 const d=defs[id];if(!d)return null;
 const img=images[d[0]];if(!imageOK(img))return null;
 if(precache.has(id))return precache.get(id);
 const scale=Math.min(1,384/Math.max(img.naturalWidth,img.naturalHeight));
 const W=Math.round(img.naturalWidth*scale),H=Math.round(img.naturalHeight*scale);
 const make=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
 const body=make(),base=body.getContext('2d');if(!base)return null;
 base.drawImage(img,0,0,W,H);
 const reserved=make(),rg=reserved.getContext('2d');if(!rg)return null;
 const cut=(g,poly)=>{
  g.beginPath();
  for(let i=0;i<poly.length;i+=2){const p=poly[i]*W/unit,q=poly[i+1]*H/unit;i===0?g.moveTo(p,q):g.lineTo(p,q);}
  g.closePath();
 };
 const parts=[];
 // Earlier owners get overlap priority. For each part, eliminate already-owned pixels;
 // a narrow lip of original pixels remains under the seam rather than overdraw a limb.
 for(const [name,parent,x,y,poly] of d[4]){
  const composite=make(),g=composite.getContext('2d');
  cut(g,poly);g.fillStyle='#000';g.fill();
  g.globalCompositeOperation='destination-out';g.drawImage(reserved,0,0);
  base.globalCompositeOperation='destination-out';base.drawImage(composite,0,0);
  rg.globalCompositeOperation='source-over';rg.drawImage(composite,0,0);
  g.globalCompositeOperation='source-in';g.drawImage(img,0,0,W,H);
  parts.push({name,parent,x,y,src:composite,tints:new Map()});
 }
 parts.push({name:'chest',parent:'root',x:d[3]*100,y:63,src:body,tints:new Map()});
 parts.sort((a,b)=>(indexOrder[a.name]??2.5)-(indexOrder[b.name]??2.5));
 const bones=Object.fromEntries(parts.map(b=>[b.name,b]));
 bones.root={name:'root',x:d[3]*100,y:100};
 const out={w:d[1],h:d[2],anchor:d[3],bones,parts};
 precache.set(id,out);return out;
}

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const mix=(a,b,k)=>a+(b-a)*k;
const ease=t=>t*t*(3-2*t);
const tracks={
 sword:[[-.80,.43,.18],[.54,-.72,-.18],[-.34,.10,.19],[.65,-.93,-.27]],
 shaman:[[-.32,-.18,.09],[-.62,-.35,.13]],
 archer:[[.37,-.61,.13],[.33,-.78,.11]],
 skel:[[-.29,.71,.17]],yak:[[-.9,.49,.24]],golem:[[-1.1,.42,.22]],ghost:[[-.28,.36,.16]],bird:[[.30,-.42,.25]]
};
function sample(id,s){
 const phase=s.t*(s.state==='run'?14:3.3)+(s.seed||0);
 const a=Math.sin(phase), c=Math.cos(phase), p={root:[0,0,0],chest:[a*.028,0,a*.54],head:[a*-.06,0,a*.28],
  leadArm:[c*.055,0,0],rearArm:[-c*.057,0,0],leadLeg:[0,0,0],rearLeg:[0,0,0],cape:[c*.105,0,0],weapon:[a*.027,0,0]};
 const {state}=s;
 if(id==='bird'){
  const f=Math.sin(s.t*(state==='strike'?19:13)+(s.seed||0));
  p.leadArm[0]=f*.54;p.rearArm[0]=-f*.25;p.cape[0]=f*.11;
  p.head[0]=state==='strike'?.30:-f*.08;p.leadLeg[1]=f*.85;
 }
 if(id==='ghost'){p.root[2]=a*1.2;p.cape[0]=c*.30;p.leadArm[0]=a*.20;p.rearArm[0]=-a*.26;}
 if(state==='run'){
  const k=clamp((s.speed||150)/215,.33,1), f=a*k;
  p.chest=[.05+c*.045,k*.45,-Math.abs(a)*2.5*k];p.head=[-.055-.05*c,0,0];
  p.leadLeg=[f*.29,0,-Math.max(0,a)*5*k];p.rearLeg=[-f*.26,0,-Math.max(0,-a)*5*k];
  p.leadArm=[-f*.23,0,0];p.rearArm=[f*.25,0,0];p.weapon=[f*.12,0,0];p.cape=[-.21+c*.18,0,0];
  if(id==='yak'||id==='golem'){p.weapon[0]*=.25;p.leadArm[0]*=.48;p.chest[0]*=.42;p.chest[2]*=.62;}
 }
 if(state==='air'){
  const k=clamp((s.speed||0)/650,-1,1);
  p.chest=[k*.16,0,-1.8];p.head=[-.08*k,0,.4];p.leadArm=[.11-k*.24,0,0];p.rearArm=[-.22-k*.17,0,0];
  p.leadLeg=[-.25,2,-6];p.rearLeg=[.27,-1,-4];p.cape=[.21-k*.35,0,0];
 }
 if(state==='dodge'){p.root=[.24,1,0];p.chest=[.14,4,6];p.head=[-.17,0,0];
  p.leadLeg=[-.33,1,-4];p.rearLeg=[.30,-4,-5];p.leadArm=[-.31,0,0];p.cape=[-.61,0,0];}
 if(state==='hurt'||state==='break'){
  const k=state==='break'?1:clamp(s.progress??1,0,1);
  p.chest=[-.2*k,-3*k,4*k];p.head=[-.33*k,0,-1.3*k];p.leadArm=[.34*k,0,0];p.rearArm=[-.44*k,0,0];p.cape=[.30*k,0,0];
  p.leadLeg=[-.1*k,0,0];p.rearLeg=[.16*k,0,0];
 }
 if(state==='windup'||state==='strike'||state==='cast'){
  const q=clamp(s.progress??.52,0,1),clip=tracks[id]||tracks.sword,track=clip[((Math.trunc(s.step||0)%clip.length)+clip.length)%clip.length];
  const k=state==='windup'?ease(q):q<.27?ease(q/.27):1-ease(clamp((q-.62)/.38,0,1));
  const wind=state==='windup'||q<.27,sw=wind?-k:k;
  p.chest=[track[2]*sw,4*sw,Math.sin(q*Math.PI)*-3];
  p.head=[-track[2]*sw*.61,0,0];p.leadArm=[track[0]*sw,p.chest[1]*.61,-2*k];
  p.rearArm=[track[1]*k,0,-1.8*k];p.weapon=[(id==='archer'?.28:.35)*sw,0,0];p.cape=[-.58*sw,0,0];
  p.leadLeg=[-.12*sw,1.1*sw,-.65*k];p.rearLeg=[.13*sw,-.9*sw,-.65*k];
  if(id==='bird'){p.chest[0]=.12*sw;p.leadArm[0]+=.37*a;p.rearArm[0]-=.27*a;}
  if(state==='cast'){p.chest[2]-=3*k;p.rearArm[0]-=.34*k;p.weapon[0]-=.18*k;}
 }
 if(state==='greet'||state==='work'){
  const k=.5+.5*Math.sin(s.t*(state==='work'?4.65:3)+s.seed);
  p.head[0]=.11*k;p.chest[0]=.035*k;
  if(state==='work'){p.leadArm[0]=mix(-.40,.29,ease(k));p.weapon[0]=-.19*k;p.chest[2]=1.2*k;}
  else {p.rearArm[0]=-.32*k;p.leadArm[0]=.22*k;p.cape[0]=-.08*k;}
 }
 return p;
}
const playback=new WeakMap();
function animation(id,s){
 const fresh=()=>sample(id,s);
 if(!s.actor)return fresh();
 const prev=playback.get(s.actor);
 if(prev&&prev.id===id&&s.t===prev.time&&s.state===prev.state)return prev.pose;
 let pose=fresh(),old=null,cut=s.t;
 if(prev&&prev.id===id&&s.t>=prev.time&&s.t-prev.time<.25){
   if(prev.state!==s.state)old=prev.pose;
   else {old=prev.old;cut=prev.cut;}
   const alpha=ease(clamp((s.t-cut)/.085,0,1));
   if(old&&alpha<1){
    for(const key of Object.keys(pose))for(let a=0;a<3;a++)pose[key][a]=mix(old[key][a],pose[key][a],alpha);
   }else old=null;
 }
 playback.set(s.actor,{id,time:s.t,state:s.state,pose,old,cut});
 return pose;
}
function tint(b,col){
 if(!col)return b.src;if(b.tints.has(col))return b.tints.get(col);
 const c=document.createElement('canvas');c.width=b.src.width;c.height=b.src.height;
 const g=c.getContext('2d');g.drawImage(b.src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);
 if(b.tints.size>=4)b.tints.delete(b.tints.keys().next().value);
 b.tints.set(col,c);return c;
}
function draw(ctx,id,images,s,color){
 const r=bake(id,images);if(!r)return false;
 const poses=animation(id,s), trans={};const w=r.w/100,h=r.h/100;
 function joint(b){
  if(trans[b.name])return trans[b.name];
  const [angle,dx,dy]=poses[b.name]||[0,0,0],px=b.x*w,py=b.y*h;
  if(!b.parent)return trans[b.name]=[dx*w,dy*h,angle];
  const parent=r.bones[b.parent], prev=joint(parent), ss=Math.sin(prev[2]),cc=Math.cos(prev[2]);
  const x=px-parent.x*w+dx*w,y=py-parent.y*h+dy*h;
  return trans[b.name]=[prev[0]+cc*x-ss*y,prev[1]+ss*x+cc*y,prev[2]+angle];
 }
 ctx.save();
 for(const b of r.parts){
  const [x,y,a]=joint(b);
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(tint(b,color),-b.x*w,-b.y*h,r.w,r.h);ctx.restore();
 }
 ctx.restore();
 return true;
}
function measure(id){const d=defs[id];return d?{image:d[0],width:d[1],height:d[2]}:null;}
const rig=Object.freeze({draw,measure,sample,ids:Object.freeze(Object.keys(defs))});
if(typeof module==='object'&&module.exports)module.exports=rig;else root.MahaRig=rig;
})(typeof globalThis==='object'?globalThis:this);
