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
  ['head','chest',51,49,[27,0,79,0,83,24,77,39,66,48,52,49,41,47,32,49,24,37]],
  ['weapon','leadArm',24,47,[0,40,20,37,37,38,51,28,67,16,100,12,100,41,81,47,65,51,48,48,33,53,6,58,0,56]],
  ['leadArm','chest',38,47,[26,36,40,37,47,46,41,58,19,62,7,56,8,44]],
  ['rearArm','chest',70,46,[64,37,78,37,95,45,100,67,96,83,81,81,70,70,69,57]]
 ]],
 golem:['o0',133,173,.50,[
  ['rearLeg','root',73,81,[62,78,82,77,100,87,100,100,62,100,57,90]],
  ['leadLeg','root',34,81,[24,75,43,75,49,82,42,92,36,100,5,100,4,92,17,83]],
  ['head','chest',48,51,[23,0,72,0,76,24,70,39,63,50,46,53,29,49,21,40]],
  ['weapon','leadArm',21,48,[0,42,18,40,34,36,62,24,71,11,100,7,100,41,88,44,68,44,40,51,23,57,0,58]],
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
const indexOrder={...Object.fromEntries(drawOrder.map((s,i)=>[s,i])),rearShin:.08,leadShin:1.08};
// Knees and soles rigged against each actor's authored stance in sprite percent coordinates.
const legRests={
 sword:[[26,85,15,98],[67,85,74,98]],shaman:[[40,94,41,99],[62,94,69,99]],
 archer:[[41,89,37,98],[69,89,75,98]],skel:[[57,89,53,98],[84,88,85,98]],
 yak:[[35,88,26,98],[76,88,82,98]],golem:[[28,89,20,98],[77,89,82,98]],
 npc_s:[[30,92,26,99],[70,93,74,99]],npc_m:[[31,93,26,99],[68,93,72,99]],
 npc_r:[[37,92,35,99],[72,93,70,99]]
};
function splitCut(poly,kx,ky,ax,ay,wantLower){
 const out=[],sgn=wantLower?1:-1,dist=(x,y)=>((x-kx)*ax+(y-ky)*ay)*sgn;
 for(let i=0;i<poly.length;i+=2){const j=(i+2)%poly.length,ax=poly[i],ay=poly[i+1],bx=poly[j],by=poly[j+1],a=dist(ax,ay),b=dist(bx,by);
  if(a>=0)out.push(ax,ay);
  if((a>=0)!==(b>=0)){const k=a/(a-b);out.push(ax+(bx-ax)*k,ay+(by-ay)*k);}
 }
 return out;
}
function actorCuts(id,entries){
 const leg=legRests[id];if(!leg)return entries;
 return entries.flatMap(b=>{
   const [name,parent,x,y,poly]=b,idx=name==='leadLeg'?0:name==='rearLeg'?1:-1;
   if(idx<0)return [b];const [kx,ky,fx,fy]=leg[idx];
   const vx=fx-x,vy=fy-y,up=splitCut(poly,kx,ky,vx,vy,false),lo=splitCut(poly,kx,ky,vx,vy,true);
   if(up.length<6||lo.length<6)return [b];
   return [[name,parent,x,y,up],[idx===0?'leadShin':'rearShin',name,kx,ky,lo]];
 });
}
const imageOK=im=>im&&im.complete&&im.naturalWidth>0;
// Authored in-fill: a character cut painted without the overlying arm, so new broad
// motions expose cloth/armor instead of the background through the actor's body.
const support={
 sword:{poly:[42,40,54,43,62,51,61,60,55,69,42,72,35,65,36,52],dark:'#37221a',light:'#9d5d22',band:'#f0b850',trim:'#493323'},
 shaman:{poly:[43,45,57,47,66,51,67,64,60,73,40,73,36,64],dark:'#2a1b2b',light:'#644650',band:'#bc8e4a',trim:'#3a283b'},
 archer:{poly:[41,46,54,44,64,47,70,56,66,68,57,76,42,73,34,58],dark:'#2f3020',light:'#626f3a',band:'#bf9238',trim:'#434522'},
 skel:{poly:[58,55,71,49,80,49,86,60,82,75,65,77,57,70],dark:'#352822',light:'#775134',band:'#af8547',trim:'#3f2a21'},
 yak:{poly:[38,38,56,35,71,40,84,49,79,70,65,80,41,80,29,67,28,52],dark:'#4d231d',light:'#8c2824',band:'#bc862a',trim:'#51251e'},
 golem:{poly:[35,37,54,35,75,39,85,50,80,67,69,80,41,80,26,67,27,49],dark:'#47412e',light:'#767360',band:'#b59340',trim:'#4c4135'}
};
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
 for(const [name,parent,x,y,poly] of actorCuts(id,d[4])){
  const composite=make(),g=composite.getContext('2d');
  cut(g,poly);g.fillStyle='#000';g.fill();
  g.globalCompositeOperation='destination-out';g.drawImage(reserved,0,0);
  base.globalCompositeOperation='destination-out';base.drawImage(composite,0,0);
  rg.globalCompositeOperation='source-over';rg.drawImage(composite,0,0);
  g.globalCompositeOperation='source-in';g.drawImage(img,0,0,W,H);
  if((id==='yak'||id==='golem')&&name==='weapon'){
   // The original club handle is occluded behind the face. Rebuild the hidden
   // span so a swing away from the face does not reveal a floating club head.
   g.globalCompositeOperation='destination-over';
   g.lineCap='round';
   for(const [col,width] of [['#32261d',.061],['#725641',.045],['#ad7c4b',.022]]){
    g.lineWidth=W*width;g.strokeStyle=col;g.beginPath();g.moveTo(W*.18,H*.49);g.lineTo(W*.91,H*.27);g.stroke();
   }
  }
  parts.push({name,parent,x,y,src:composite,tints:new Map()});
 }
 if(support[id]){
  const cfg=support[id],under=make(),ug=under.getContext('2d');
  cut(ug,cfg.poly);ug.lineWidth=Math.max(1,W*.013);ug.strokeStyle=cfg.trim;ug.stroke();ug.save();ug.clip();
  const light=ug.createLinearGradient(W*.35,H*.41,W*.73,H*.76);light.addColorStop(0,cfg.light);light.addColorStop(.65,cfg.dark);light.addColorStop(1,cfg.light);
  ug.fillStyle=light;ug.fillRect(0,0,W,H);
  ug.strokeStyle=cfg.band;ug.lineWidth=Math.max(1,W*.025);ug.beginPath();ug.moveTo(W*.23,H*.51);ug.quadraticCurveTo(W*.54,H*.71,W*.87,H*.57);ug.stroke();
  ug.strokeStyle=cfg.trim;ug.lineWidth=Math.max(1,W*.018);ug.beginPath();ug.moveTo(W*.30,H*.60);ug.quadraticCurveTo(W*.56,H*.78,W*.88,H*.64);ug.stroke();ug.restore();
  // Draw under the original chest, not over it, and stay within a compact torso silhouette.
  base.globalCompositeOperation='destination-over';base.drawImage(under,0,0);
 }
 parts.push({name:'chest' ,parent:'root',x:d[3]*100,y:63,src:body,tints:new Map()});
 const order=b=>((id==='yak'||id==='golem')&&b.name==='weapon')?1.9:indexOrder[b.name]??2.5;
 parts.sort((a,b)=>order(a)-order(b));
 const bones=Object.fromEntries(parts.map(b=>[b.name,b]));
 bones.root={name:'root',x:d[3]*100,y:100};
 const out={w:d[1],h:d[2],anchor:d[3],bones,parts,feet:legRests[id]};
 precache.set(id,out);return out;
}

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const mix=(a,b,k)=>a+(b-a)*k;
const ease=t=>t*t*(3-2*t);
const tau=2*Math.PI, cycle=t=>((t%1)+1)%1;
const speeds={sword:340,shaman:340,archer:340,skel:145,yak:80,golem:55};
const gaitRate=(id,speed)=>slope(speed/((id==='golem')?66:(id==='yak')?59:110),.35,3.4);
function slope(x,a,b){return clamp(x,a,b)}
// [hips travel, hips drop, torso lean, lead arm, rear arm, weapon wrist, head].
const keys={
 sword:[
  [[0,0,0,0,0,0,0],[-3,3,-.32,-1.02,-.62,-.44,-.10],[7,4,.27,1.19,-.43,.66,.10],[4,2,.21,1.22,-.27,.42,.08],[0,0,0,0,0,0,0]],
  [[0,0,0,0,0,0,0],[-3,2,-.22,1.08,.62,.50,.12],[8,5,.24,-1.08,.12,-.40,-.13],[5,3,.17,-1.16,.35,-.24,-.04],[0,0,0,0,0,0,0]],
  [[0,0,0,0,0,0,0],[-4,3,-.26,.70,.12,.60,-.07],[11,2,.24,-.22,.35,-.18,.07],[7,2,.14,-.28,.20,-.12,.04],[0,0,0,0,0,0,0]],
  [[0,0,0,0,0,0,0],[-2,7,.20,1.02,-.20,.58,.11],[4,-3,-.06,-1.33,-.55,-.62,-.21],[5,0,-.08,-1.54,-.23,-.59,-.12],[0,0,0,0,0,0,0]]
 ],
 shaman:[
  [[0,0,0,0,0,0,0],[-3,2,-.14,.58,.38,.12,-.16],[4,0,.16,-.84,-.28,-.44,-.14],[2,1,.10,-.65,.08,-.20,.06],[0,0,0,0,0,0,0]],
  [[0,0,0,0,0,0,0],[-4,1,-.18,.40,.29,.16,.05],[0,-2,-.07,-.64,-1.0,-.45,-.18],[3,2,.15,-.54,-.68,-.21,-.06],[0,0,0,0,0,0,0]]
 ],
 archer:[
  [[0,0,0,0,0,0,0],[-4,3,-.11,.66,-.41,-.49,-.13],[3,1,.13,-.51,-.60,-.19,-.08],[2,3,.06,-.35,-.55,-.25,.08],[0,0,0,0,0,0,0]],
  [[0,0,0,0,0,0,0],[-3,4,-.18,.69,-.68,-.21,.04],[4,-1,.09,-.49,-1.03,-.11,-.15],[4,0,.10,-.61,-.83,.04,-.14],[0,0,0,0,0,0,0]]
 ],
 skel:[[[0,0,0,0,0,0,0],[3,6,.15,.63,.43,-.18,-.08],[-9,4,-.21,-.24,-.61,-.08,.15],[-6,2,-.13,-.31,-.39,.15,-.10],[0,0,0,0,0,0,0]]],
 yak:[[[0,0,0,0,0,0,0],[5,1,.18,.83,.24,.53,.11],[-9,6,-.28,-.86,-.40,-.51,-.19],[-6,5,-.30,-1.0,-.32,-.39,-.09],[0,0,0,0,0,0,0]]],
 golem:[[[0,0,0,0,0,0,0],[5,4,.14,.94,-.32,.63,.13],[-10,8,-.24,-.82,-.68,-.58,-.21],[-8,7,-.11,-.97,-.35,-.44,-.08],[0,0,0,0,0,0,0]]],
 ghost:[[[0,0,0,0,0,0,0],[4,0,.20,.13,.45,0,-.24],[-6,-1,-.27,-.54,-.59,0,-.14],[-3,2,-.10,-.30,-.25,0,.13],[0,0,0,0,0,0,0]]],
 bird:[[[0,0,0,0,0,0,0],[2,-2,.14,-.46,.35,0,-.18],[-5,2,-.28,.68,.23,0,.24],[-3,1,-.14,.42,.12,0,.16],[0,0,0,0,0,0,0]]]
};
const moments=[0,.23,.39,.65,1],enemyMoments=[0,.25,.44,.72,1];
function trackPose(id,s){
 const collection=keys[id]||keys.sword,ix=cycle((Math.trunc(s.step||0)%collection.length)/collection.length)*collection.length,track=collection[Math.round(ix)%collection.length];
 const q=clamp(s.progress??.5,0,1),monster=!(id==='sword'||id==='shaman'||id==='archer'),times=monster?enemyMoments:moments;
 if(s.state==='windup')return track[1].map(x=>x*ease(q));
 const t=monster?mix(times[1],1,q):q;
 let i=0;while(i<times.length-2&&t>times[i+1])i++;
 const range=(t-times[i])/(times[i+1]-times[i]),v=ease(clamp(range,0,1));
 return track[i].map((x,k)=>mix(x,track[i+1][k],v));
}
// Contact: backward travel relative to the moving character with no vertical movement.
// Recovery: knee bends, shoe travels forward then lands; the feet alternate half a stride.
function footfall(q,reach,lift,facing=1){
 q=cycle(q);const stance=.57;
 if(q<=stance)return [0,facing*mix(reach,-reach,q/stance),0];
 const k=(q-stance)/(1-stance);
 return [0,facing*mix(-reach,reach,ease(k)),-lift*Math.pow(Math.sin(Math.PI*k),1.35)];
}
function sample(id,s){
 const t=Number.isFinite(s.t)?s.t:0,seed=s.seed||0,dir=speeds[id]&&id!=='sword'&&id!=='shaman'&&id!=='archer'?-1:1;
 const {state}=s,breath=Math.sin(t*2.65+seed),p={root:[0,0,0],chest:[breath*.016,0,breath*.40],head:[-.023*Math.sin(t*1.5+seed),0,.12],
  leadArm:[-.035*breath,0,0],rearArm:[.026*breath,0,0],leadLeg:[0,0,0],rearLeg:[0,0,0],cape:[.061*Math.sin(t*4.05+seed-.35),0,0],weapon:[.022*breath,0,0],
  leadFoot:[0,0,0],rearFoot:[0,0,0],pelvis:[0,0,0]};
 if(state==='run'){
  const speed=Math.max(0,Math.abs(s.speed||0)),ref=speeds[id]||230,heavy=id==='yak'||id==='golem',strength=clamp(speed/ref,.18,1.18);
  const phase=s.gait??(t*gaitRate(id,speed)+seed*.13),a=Math.sin(phase*tau),c=Math.cos(phase*tau);
  const force=(heavy?.55:1)*strength;
  const f=id==='golem'?7.8:id==='yak'?9.5:11.0;
  const reach=clamp(f*.34+f*.65*strength,3,14),rise=(heavy?4.2:8.3)*strength;
  const stanceSpread=id==='sword'?6:heavy?3.5:2.2;
  p.leadFoot=footfall(phase,reach,rise,dir);p.rearFoot=footfall(phase+.5,reach,rise*(heavy?1:.92),dir);
  p.leadFoot[1]+=stanceSpread*dir;p.rearFoot[1]-=stanceSpread*dir;
  p.pelvis=[0,dir*(1.8+a*1.2)*force,(3.2-Math.abs(c)*3.2)*force];
  p.chest=[dir*(.19+.067*a)*force,(2.1+c*.65)*dir*force,-.38-Math.abs(a)*2.15*force];
  p.head=[dir*(-.13-c*.07)*force,-.34*dir,Math.abs(c)*.36];
  p.leadArm=[-dir*a*(heavy?.29:.64)*strength,-.3,0];
  p.rearArm=[dir*a*(heavy?.25:.61)*strength,.25,0];
  p.weapon=[dir*(heavy?.06:.21)*Math.sin(phase*tau-.58)*strength,0,0];
  p.cape=[-.25*dir*strength+.21*Math.sin(phase*tau-.8),0,0];
 }
 if(id==='bird'){
  const f=Math.sin(t*(state==='strike'?21:14)+seed),r=Math.sin(t*(state==='strike'?21:14)+seed-.59);
  p.root[2]=r*1.75;p.leadArm[0]=f*.69;p.rearArm[0]=-r*.42;p.cape[0]=r*.36;p.cape[2]=r;
  p.head[0]=state==='strike'?.22:-f*.12;p.leadLeg[1]=f*1.15;
 }
 if(id==='ghost'){p.root[2]=breath*2.9;p.cape[0]=.38*Math.sin(t*4.1+seed-.5);p.leadArm[0]=breath*.26;p.rearArm[0]=-breath*.32;p.head[0]-=.065*breath;}
 if(state==='land'){
  const k=clamp(s.progress??1,0,1),squash=Math.sin(k*Math.PI*.5);
  p.pelvis=[0,1.2*squash,4.8*squash];p.chest=[.21*squash,.8,3.7*squash];p.head=[-.16*squash,0,.2];p.leadArm=[.29*squash,0,0];p.rearArm=[-.31*squash,0,0];p.cape=[.42*squash,0,0];
 }
 if(state==='air'){
  const k=clamp((s.speed||0)/650,-1,1),rise=clamp(-k,0,1);
  p.chest=[.09+k*.11,0,-1.25-rise*1.2];p.head=[-.16*k,0,.65];p.leadArm=[.25+k*.38,0,0];p.rearArm=[-.41-k*.29,0,0];
  p.leadFoot=[0,12-rise*2,-7-rise*10];p.rearFoot=[0,-6,-5-rise*6];p.cape=[.02-.55*rise+.26*k,0,0];p.weapon=[-.08+k*.23,0,0];
 }
 if(state==='dodge'){
  const k=clamp(s.progress||0,0,1),h=k<.22?ease(k/.22):1-ease((k-.22)/.78);
  p.pelvis=[0,11*h,9*h];p.chest=[.50*h,2*h,8*h];p.head=[-.20*h,0,.7];p.weapon=[-.28*h,0,0];
  p.leadFoot=[0,9*h,-6*h];p.rearFoot=[0,-12*h,-3*h];p.leadArm=[-.70*h,0,0];p.rearArm=[.58*h,0,0];p.cape=[-.92*h,0,0];
 }
 if(state==='hurt'||state==='break'){
  const strength=state==='break'?1:clamp(s.progress??1,0,1),k=1-(1-strength)**2;
  p.pelvis=[0,-4*k,3*k];p.chest=[-.43*k,-4.8*k,4.2*k];p.head=[-.30*k,0,-1.3*k];
  p.leadArm=[.42*k,0,0];p.rearArm=[-.56*k,0,0];p.cape=[.52*k,0,0];
  p.leadFoot=[0,-4*k,-3*k];p.rearFoot=[0,2.5*k,-1*k];
 }
 if(state==='windup'||state==='strike'||state==='cast'){
  const [x,y,ch,a,b,w,head]=trackPose(id,s),q=clamp(s.progress??.5,0,1),travel=clamp(Math.abs(x)*.16,0,1);
  const inAir=s.grounded===false;
  p.pelvis=[0,x*.45,Math.max(-1,y*.65)];p.chest=[ch,x*.55,y*.51];
  p.head=[head-ch*.22,0,Math.min(.8,y*.1)];
  p.leadArm[0]+=a;p.rearArm[0]+=b;p.weapon=[w,0,0];
  p.cape[0]+=ch*-.65+w*.21+Math.sin(Math.PI*q)*.22;
  if(inAir){
   p.leadFoot=[0,dir*(6.5+x*.30),-6-y*.51];
   p.rearFoot=[0,-dir*(7.2+Math.abs(x)*.31),-8+y*.48];
  }else{
   p.leadFoot=[0,x*.30,-Math.max(0,travel-.70)*3.1];
   p.rearFoot=[0,-x*.14,0];
  }
 }
 if(state==='greet'||state==='work'){
  const q=cycle(t/(state==='work'?2.2:3.6)+seed),action=Math.sin(Math.PI*clamp((q-.07)/.70,0,1))**2;
  if(state==='work'){
   const lift=ease(clamp(q/.55,0,1)),swing=ease(clamp((q-.55)/.135,0,1)),returning=ease(clamp((q-.685)/.315,0,1));
   const amount=mix(mix(-.28,-1.06,lift),.90,swing)*(1-returning);
   p.leadArm[0]=amount*.68;p.weapon[0]=-.30*lift*(1-swing)+.42*swing*(1-returning);
   p.chest=[-.10*lift+.24*swing*(1-returning),2.3*swing*(1-returning),2.6*swing*(1-returning)];
   p.pelvis[2]=2.9*swing*(1-returning);p.head[0]=.12*lift-.24*swing*(1-returning);
  }else if(id==='npc_r'){
   p.rearArm[0]=-.48*action+.11*Math.sin(t*7+seed)*action;p.head[0]=.24*action;
   p.chest=[-.053*action,-.34*action,.45*action];p.weapon[0]=.04*action;
  }else if(id==='npc_m'){
   p.leadArm[0]=-.52*action;p.rearArm[0]=.18*action;p.head[0]=.24*action-.08*Math.sin(t*8)*action;
   p.chest=[.14*action,1.3*action,1.76*action];p.pelvis[2]=1.00*action;
  }else{
   p.rearArm[0]=-.41*action;p.head[0]=.14*action;p.chest[0]=.06*action;
  }
 }
 return p;
}
const playback=new WeakMap();
function animation(id,s){
 if(!s.actor)return sample(id,s);
 const prev=playback.get(s.actor);
 if(prev&&prev.id===id&&s.t===prev.time&&s.state===prev.state&&s.progress===prev.progress)return prev.pose;
 const dt=prev&&prev.id===id?Math.max(0,s.t-prev.time):0,valid=prev&&prev.id===id&&dt<.25&&s.t>=prev.time;
 const walking=s.state==='run';
 const worldDelta=valid&&Number.isFinite(prev.worldX)&&Number.isFinite(s.worldX)?Math.abs(s.worldX-prev.worldX):0;
 const meters=worldDelta>0&&worldDelta<45?worldDelta/(id==='golem'?66:id==='yak'?59:110)/Math.max(.25,s.worldScale||1):0;
 const advance=walking?(meters||dt*gaitRate(id,Math.abs(s.speed||0))):0;
 const gait=valid?prev.gait+advance:cycle(s.t*.35+(s.seed||0)*.13);
 let pose=sample(id,{...s,gait}),old=null,cut=s.t;
 if(valid){
   if(prev.state!==s.state)old=prev.pose;
   else {old=prev.old;cut=prev.cut;}
   const blendTime=s.state==='strike'||s.state==='cast'?.036:s.state==='hurt'||s.state==='land'?.049:s.state==='run'?.11:.14;
   const a=ease(clamp((s.t-cut)/blendTime,0,1));
   if(old&&a<1){
    for(const key of Object.keys(pose))for(let i=0;i<3;i++)pose[key][i]=mix(old[key][i],pose[key][i],a);
   }else old=null;
 }
 playback.set(s.actor,{id,time:s.t,state:s.state,progress:s.progress,pose,old,cut,gait,worldX:s.worldX});
 return pose;
}
function tint(b,col){
 if(!col)return b.src;if(b.tints.has(col))return b.tints.get(col);
 const c=document.createElement('canvas');c.width=b.src.width;c.height=b.src.height;
 const g=c.getContext('2d');g.drawImage(b.src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);
 if(b.tints.size>=4)b.tints.delete(b.tints.keys().next().value);
 b.tints.set(col,c);return c;
}
// Two-link leg solver. Keep the floor coordinate for planted targets rather than
// stretching sprites; if the stride exceeds anatomy, shorten the horizontal reach.
function solveLeg(hip,knee,sole,target){
 const a=Math.hypot(knee[0]-hip[0],knee[1]-hip[1]),b=Math.hypot(sole[0]-knee[0],sole[1]-knee[1]);
 const max=a+b,min=Math.abs(a-b);
 if(max<.01||min>=max-.01)return {knee,sole};
 let dx=target[0]-hip[0],dy=clamp(target[1]-hip[1],-max+.002,max-.002),xr=Math.sqrt(Math.max(0,(max-.001)**2-dy*dy));
 dx=clamp(dx,-xr,xr);
 const norm=Math.hypot(dx,dy),ux=norm>.0001?dx/norm:0,uy=norm>.0001?dy/norm:1;
 const len=clamp(norm,min+.001,max-.001);
 const bend=Math.sign((sole[0]-hip[0])*(knee[1]-hip[1])-(sole[1]-hip[1])*(knee[0]-hip[0]))||1;
 const along=(a*a+len*len-b*b)/(2*len),alt=Math.sqrt(Math.max(0,a*a-along*along))*bend;
 return {knee:[hip[0]+ux*along-uy*alt,hip[1]+uy*along+ux*alt],sole:[hip[0]+ux*len,hip[1]+uy*len]};
}
const angleOf=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
function turnDelta(a,b,c,d){const theta=angleOf(a,b)-angleOf(c,d);return Math.atan2(Math.sin(theta),Math.cos(theta));}
function draw(ctx,id,images,s,color){
 const r=bake(id,images);if(!r)return false;
 const poses=animation(id,s), trans={};const w=r.w/100,h=r.h/100;
 const rootX=r.bones.root.x,base=(x,y)=>[(x-rootX)*w,(y-100)*h];
 function joint(b){
  if(trans[b.name])return trans[b.name];
  const pose=poses[b.name]||[0,0,0],angle=pose[0],px=b.x*w,py=b.y*h;
  let dx=pose[1],dy=pose[2];
  if(b.name==='chest'&&r.feet){dx+=poses.pelvis[1];dy+=poses.pelvis[2];}
  if(!b.parent)return trans[b.name]=[dx*w,dy*h,angle];
  const parent=r.bones[b.parent], prev=joint(parent), ss=Math.sin(prev[2]),cc=Math.cos(prev[2]);
  const x=px-parent.x*w+dx*w,y=py-parent.y*h+dy*h;
  return trans[b.name]=[prev[0]+cc*x-ss*y,prev[1]+ss*x+cc*y,prev[2]+angle];
 }
 if(r.feet)for(let i=0;i<2;i++){
  const prefix=i===0?'lead':'rear',thigh=r.bones[prefix+'Leg'],shank=r.bones[prefix+'Shin'];
  if(!thigh||!shank)continue;
  const h0=base(thigh.x,thigh.y),k0=base(shank.x,shank.y),f0=base(r.feet[i][2],r.feet[i][3]);
  const root=joint(r.bones.root),hp=[h0[0]+root[0]+poses.pelvis[1]*w,h0[1]+root[1]+poses.pelvis[2]*h],f=poses[prefix+'Foot'];
  // Copy the same bind lengths to the translated hip, then request a target at the original floor.
  const translate=(p)=>[p[0]+hp[0]-h0[0],p[1]+hp[1]-h0[1]];
  const offset=Math.abs(f[1])+Math.abs(f[2])+Math.abs(poses.pelvis[1])+Math.abs(poses.pelvis[2]);
  if(offset<.005)continue;
  const solved=solveLeg(hp,translate(k0),translate(f0),[f0[0]+f[1]*w,f0[1]+f[2]*h]);
  trans[thigh.name]=[hp[0],hp[1],turnDelta(hp,solved.knee,h0,k0)];
  trans[shank.name]=[solved.knee[0],solved.knee[1],turnDelta(solved.knee,solved.sole,k0,f0)];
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
const rig=Object.freeze({draw,measure,sample,footfall,solveLeg,ids:Object.freeze(Object.keys(defs))});
if(typeof module==='object'&&module.exports)module.exports=rig;else root.MahaRig=rig;
})(typeof globalThis==='object'?globalThis:this);
