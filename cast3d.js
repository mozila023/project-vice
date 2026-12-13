/* MAHA COMBO | original, texture-free 3D cast.
   The actor is about 1 unit tall; feet contact y=0; x leads and +z faces camera.
   Mesh primitives submitted in local actor space are transformed by the scene.
   All joint targets use gameplay time, not renderer wall time. */
(function(root){
'use strict';
const DARK='#241927',GOLD='#d7993d',TRIM='#fce19b',BRONZE='#824b31',INK='#261d25';
const cast={
 sword:{skin:'#f1ad78',hair:'#38252d',coat:'#8c353c',cloth:'#511f30',metal:'#efba64',eye:'#682821',detail:'#e95a51',style:'blade',build:1.00},
 shaman:{skin:'#edbd9e',hair:'#292538',coat:'#674b90',cloth:'#362759',metal:'#dca66e',eye:'#51266b',detail:'#cda1f7',style:'spirit',build:.85},
 archer:{skin:'#e9a975',hair:'#442c2e',coat:'#587744',cloth:'#293b2c',metal:'#e0b457',eye:'#324c30',detail:'#91bb55',style:'bow',build:.91},
 npc_s:{skin:'#c48963',hair:'#36282a',coat:'#926045',cloth:'#483342',metal:'#d1a163',eye:'#3b2822',detail:'#dc693f',style:'forge',build:1.19},
 npc_m:{skin:'#e7ad76',hair:'#4a2f2f',coat:'#e1ae70',cloth:'#68425f',metal:'#cda45d',eye:'#45332d',detail:'#be6585',style:'trade',build:1.34},
 npc_r:{skin:'#d8a279',hair:'#dcd4d1',coat:'#c88648',cloth:'#7f4a27',metal:'#e2ae57',eye:'#51342b',detail:'#95beb2',style:'sage',build:.89},
 skel:{skin:'#ece0bc',hair:'#413035',coat:'#722e3e',cloth:'#43333b',metal:'#c49a5a',eye:'#ff683c',detail:'#fc704d',style:'spear',build:.89},
 yak:{skin:'#a73345',hair:'#5e2738',coat:'#a54553',cloth:'#54253b',metal:'#e4a446',eye:'#ffb84e',detail:'#ed634c',style:'club',build:1.30},
 golem:{skin:'#706b7a',hair:'#675c6f',coat:'#514b69',cloth:'#343144',metal:'#b78b54',eye:'#ffbc65',detail:'#4dd8c7',style:'stone',build:1.47}
};
const ids=Object.freeze(['sword','shaman','archer','npc_s','npc_m','npc_r','ghost','skel','bird','yak','golem']);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const frac=t=>((t%1)+1)%1, PI=Math.PI, TAU=PI*2;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const lerp=(a,b,q)=>add(a,mul(sub(b,a),q));
const rZ=(a,t)=>[a[0]*Math.cos(t)-a[1]*Math.sin(t),a[0]*Math.sin(t)+a[1]*Math.cos(t),a[2]];
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const turn=(v,x,y,z)=>[v[0]+x,v[1]+y,v[2]+z];
const e3=(x,y,z)=>[x,y,z];
const ease=t=>t*t*(3-2*t);
const seq=(p,t,values)=>{
 let n=0;while(n<p.length-2&&t>p[n+1])n++;
 return mix(values[n],values[n+1],ease(clamp((t-p[n])/(p[n+1]-p[n]),0,1)));
};
const hex=(hex,k,b=0)=>{
 const c=hex.slice(1).match(/../g).map(x=>clamp(Math.round(parseInt(x,16)*k+b),0,255));
 return '#'+c.map(x=>x.toString(16).padStart(2,'0')).join('');
};
const shadeCache=new Map();
function S(c,k){const s=c+k;if(!shadeCache.has(s))shadeCache.set(s,hex(c,k));return shadeCache.get(s)}
const light=c=>S(c,1.16), dark=c=>S(c,.72);
function foot(gait,width,rise){
 const q=frac(gait),a=.57;
 if(q<a)return [width*(1-2*q/a),0];
 const air=(q-a)/(1-a);
 return [mix(-width,width,ease(air)),rise*Math.sin(PI*air)**1.55];
}
// A two-link bend around a knee/elbow plane perpendicular to the target vector.
function bent(a,b,L1,L2,bend){
 const d=sub(b,a),distance=Math.hypot(...d)||1e-5,u=norm(d);
 const h=clamp(distance,Math.abs(L1-L2)+.002,L1+L2-.002);
 const along=(L1*L1+h*h-L2*L2)/(2*h),height=Math.sqrt(Math.max(0,L1*L1-along*along));
 const bendAxis=norm(sub(bend,mul(u,bend[0]*u[0]+bend[1]*u[1]+bend[2]*u[2])));
 return add(add(a,mul(u,along)),mul(bendAxis,height));
}
function motion(id,p={}){
 const t=Number.isFinite(p.t)?p.t:0, seed=p.seed||0,state=p.state||'idle';
 const q=clamp(Number.isFinite(p.progress)?p.progress:.5,0,1),speed=Math.abs(p.speed||0);
 const blink=Math.max(.15,Math.min(1,Math.abs(frac(t*.23+seed*.37)-.92)*87));
 const aw=Math.sin(t*2.7+seed), d={
  hipX:0,hipY:.438+.008*aw,lean:.018*aw,headTilt:-.014*aw,faceX:0,
  a:[.143,.46,.120],b:[-.145,.46,-.105], f:[-.065,.046,.087],g:[.084,.046,-.087],
  prop:.055*aw,coil:0,blink,flow:.042*Math.sin(t*3.7+seed-.4),flight:0, state, q
 };
 if(state==='run'){
  const force=clamp(speed/(id==='yak'?85:id==='golem'?60:265),.34,1);
  const phase=p.gait??t*(id==='yak'?1.32:id==='golem'?1.02:clamp(1+speed/140,1.3,3.25))+seed*.16;
  const u=foot(phase,.15*force,.095*force),v=foot(phase+.5,.15*force,.095*force),s=Math.sin(phase*TAU),c=Math.cos(phase*TAU);
  d.hipX=.028*force;d.hipY=.432+(.012+Math.abs(c)*.017)*force;
  d.f=[u[0]-.020,u[1]+.046,.090];d.g=[v[0]+.010,v[1]+.046,-.080];
  d.a=[.093-.152*s*force,.469+.032*Math.abs(s),.138];
  d.b=[-.070+.146*s*force,.468+.027*Math.abs(s),-.111];
  d.lean=-.20*force+.040*c;d.headTilt=.115*force-.032*c;d.prop=.26*s;
  d.flow=.15+.17*Math.sin(phase*TAU-.65);
 }
 if(state==='air'){
  const k=clamp((p.speed||0)/580,-1,1);d.lean=-.17+k*.14;d.hipY=.455;d.headTilt=-k*.09;
  d.f=[.19,.155,.100];d.g=[-.115,.116,-.07];d.a=[.20,.55,.11];d.b=[-.22,.59,-.10];d.prop=-.45;
  d.flow=.40-.24*k;
 }
 if(state==='land'){
  const k=ease(q);d.hipY=.445-.09*k;d.f=[-.091,.047,.115];d.g=[.105,.047,-.10];
  d.a=[.19,.426+.03*k,.135];d.b=[-.20,.43+.03*k,-.12];d.lean=-.32*k;d.headTilt=.19*k;d.flow=.21*k;
 }
 if(state==='dodge'){
  const k=Math.sin(PI*q)**.65;d.hipX=.125*k;d.hipY=.448-.15*k;
  d.f=[.17*k-.04,.07,.13];d.g=[-.23*k+.05,.048,-.08];d.lean=-.64*k;
  d.a=[.245,.365,.14];d.b=[-.16,.39,-.09];d.prop=-.72*k;d.flow=.71*k;d.headTilt=.245*k;
 }
 if(state==='hurt'||state==='break'){
  const k=state==='break'?1:ease(q);d.hipX=-.059*k;d.hipY=.454-.074*k;d.lean=.51*k;
  d.headTilt=.27*k;d.a=[.23,.51,.125];d.b=[-.23,.60,-.11];d.f=[-.12,.06,.15];d.g=[.144,.046,-.08];
  d.prop=-.60*k;d.flow=-.28*k;
 }
 if(state==='strike'||state==='windup'||state==='cast'){
  const i=((Math.trunc(p.step||0)%4)+4)%4,end=id==='yak'||id==='golem'||id==='skel';
  const time=state==='windup'?q*.25:end?mix(.25,1,q):q, m=[0,.24,.405,.62,1], arc=xs=>seq(m,time,xs);
  const weight=arc([0,-.78,1.2,.72,0]),charge=arc([0,1,.2,.05,0]),hit=arc([0,0,1,.55,0]);
  d.hipX=weight*.087;d.hipY=.442+arc([0,-.058,-.043,-.022,0]);
  d.lean=-.29*weight;d.headTilt=.12*weight;d.faceX=.035*weight;d.flow=.47*weight;
  d.f=[-.078+.111*hit,.047,.112];d.g=[.105-.166*hit,.047,-.104];
  d.a=[.14+arc([0,-.30,.27,.17,0]),.46+arc([0,.31,.02,.015,0]),.12];
  d.b=[-.145+arc([0,-.045,.09,.05,0]),.46+.11*charge,.00-.12];
  d.prop=arc([0,1.15,-.69,-.92,0]);d.coil=charge;
  if(id==='sword'){
   const moves=[
    [[-.29,.30,.10,-.08],[.29,.28,-.03,-.05],[1.39,.38,-.64,-.93]],
    [[.14,.19,.32,.20],[-.06,.12,.27,.20],[-.65,-.45,.78,.45]],
    [[-.25,-.31,.35,.14],[.02,.06,.03,.04],[2.75,1.64,-.02,-.33]],
    [[.08,.06,.27,.20],[-.10,-.09,.30,.24],[-1.3,-1.08,.91,1.14]]
   ][i];
   const k=j=>arc([0,moves[j][0],moves[j][2],moves[j][3],0]);
   d.a=[.13+k(0),.50+k(1),.135+.033*hit];d.prop=k(2);
  }
  if(id==='shaman'){
   d.a=[.14+.23*hit,.54+.13*charge,.16];d.b=[-.20+.17*hit,.53+.19*hit,-.12];
   d.prop=.32-.54*charge;d.headTilt=.10-.26*charge;d.coil=Math.max(charge,hit*.78);
  }
  if(id==='archer'){
   d.a=[.23+.16*hit,.616+.035*charge,.12];d.b=[-.19-.13*charge+.22*hit,.608+.024*hit,-.08];
   d.prop=-.15-.19*charge;d.headTilt=.1-.15*charge;d.coil=charge;
  }
  if(end&&id!=='skel'){
   d.a=[.081+.13*charge+.19*hit,.495+.31*charge-.084*hit,.15];d.b=[-.15-.14*charge,.46+.14*hit,-.10];
   d.prop=arc([.84,1.88,-.68,-.83,.84]);d.lean=-.34*weight;
  }
  if(id==='skel'){
   d.a=[.125-.22*charge+.29*hit,.501+.083*charge,.14];d.b=[-.11-.09*charge+.22*hit,.50,-.10];d.prop=arc([.06,.48,-.12,-.25,.06]);
  }
  if(p.grounded===false){d.f[1]+=.08+.04*charge;d.g[1]+=.105-.03*hit;}
 }
 if(id.startsWith('npc_')){
  const cycle=frac(t/(id==='npc_s'?2.8:id==='npc_m'?4.1:4.8)+seed*.21),g=state==='greet'?Math.sin(PI*clamp((cycle-.07)/.8,0,1))**2:0;
  if(id==='npc_s'){
   d.a=[.089,.58+.16*g,.173];d.prop=1.04;
   if(state==='work'){
    const high=seq([0,.60,.73,1],cycle,[0,1,-.36,0]);
    const hit=seq([0,.62,.73,.90,1],cycle,[0,0,1,.17,0]);
    d.a=[.10+.09*hit,.56+.42*high,.185];d.hipY-=.062*hit;d.lean=-.35*hit+.12*high;d.prop=1.07+1.27*high;
   }
  }else if(id==='npc_m'){
   d.a=[.19+.055*g,.50+.211*g,.14];d.b=[-.16,.47,-.12];d.lean=-.10*g;
   d.headTilt=.19*g-.068*Math.sin(t*7.1)*g;d.prop=.12+.2*g;
  }else{
   d.a=[.16+.14*g,.54+.073*g,.15];d.b=[-.125,.49+.16*g,-.123];
   d.headTilt=-.17*g;d.lean=.048*g;d.prop=.11-.42*g;
  }
 }
 return d;
}
// Smooth hand-authored solids. Swept cross-sections are built in the same coordinate
// space as props and limbs so the shoulder plates, hem and ornaments follow the rig.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function submit(api,V,F,c,smooth=true){
 if(!api.mesh)return false;
 const normals=V.map(()=>[0,0,0]);
 if(smooth)for(const f of F){
  const n=cross(sub(V[f[1]],V[f[0]]),sub(V[f[2]],V[f[0]]));
  for(const i of f)normals[i]=add(normals[i],n);
 }
 api.mesh(V,F,c,smooth?normals.map(norm):undefined);
 return true;
}
function skinLoft(api,at,rings,c,N=15){
 if(!api.mesh)return false;
 const V=[],F=[];
 for(const row of rings){
  const [y,rx,rz,ox=0,oz=0]=row;
  for(let i=0;i<N;i++){const a=i*TAU/N;V.push(at(ox+rx*Math.cos(a),y,oz+rz*Math.sin(a)));}
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){
  const a=j*N+i,b=j*N+(i+1)%N;F.push([a,a+N,b+N,b]);
 }
 F.push(Array.from({length:N},(_,i)=>i));
 F.push(Array.from({length:N},(_,i)=>rings.length*N-1-i));
 return submit(api,V,F,c);
}
function petalSolid(api,at,width,height,depth,c,bend=0){
 if(!api.mesh)return false;
 const V=[],F=[],tip=[0,.12,.35,.62,.83,1],N=8;
 const profile=[.04,.57,1,.77,.43,.015];
 for(let j=0;j<tip.length;j++)for(let i=0;i<N;i++){
  const a=i*TAU/N,w=profile[j],t=tip[j];
  V.push(at(Math.cos(a)*width*w+bend*t*t,height*t,Math.sin(a)*depth*w));
 }
 for(let j=0;j<tip.length-1;j++)for(let i=0;i<N;i++){
  const a=j*N+i,b=j*N+(i+1)%N;F.push([a,a+N,b+N,b]);
 }
 F.push(Array.from({length:N},(_,i)=>i));
 F.push(Array.from({length:N},(_,i)=>tip.length*N-1-i));
 return submit(api,V,F,c);
}
function sheet(api,shape,c,deep=.012){
 if(!api.mesh)return false;
 const area=shape.reduce((a,[x,y],i)=>a+x*shape[(i+1)%shape.length][1]-y*shape[(i+1)%shape.length][0],0); if(area<0)shape=[...shape].reverse();
 const n=shape.length,h=mul(shape.reduce((a,b)=>add(a,b),[0,0,0]),1/n),V=[...shape,turn(h,0,0,deep),...shape.map(v=>turn(v,0,0,-deep))],F=[];
 // Outline shape follows a simple polygon, with the center intentionally convex.
 for(let i=0;i<n;i++){
  const j=(i+1)%n;F.push([n,i,j],[i,n+1+i,n+1+j,j]);
 }
 F.push(Array.from({length:n},(_,i)=>n*2-i));
 return submit(api,V,F,c);
}
function flexTube(api,nodes,radii,c,N=11){
 if(!api.mesh)return false;
 const V=[],F=[];
 for(let j=0;j<nodes.length;j++){
  const a=nodes[j],base=norm(sub(nodes[Math.min(j+1,nodes.length-1)],nodes[Math.max(0,j-1)]));
  const x=norm(cross(base,Math.abs(base[2])>.91?[0,1,0]:[0,0,1])),z=cross(x,base),r=radii[j];
  for(let i=0;i<N;i++){const a0=i*TAU/N;V.push(add(a,add(mul(x,Math.cos(a0)*r[0]),mul(z,Math.sin(a0)*r[1]))));}
 }
 for(let j=0;j<nodes.length-1;j++)for(let i=0;i<N;i++){
  const a=j*N+i,b=j*N+(i+1)%N;F.push([a,a+N,b+N,b]);
 }
 F.push(Array.from({length:N},(_,i)=>i));
 F.push(Array.from({length:N},(_,i)=>nodes.length*N-1-i));
 return submit(api,V,F,c);
}
function brush(api){
 const E=(p,r,c,a=0)=>api.ellipsoid(p,r,c,a), B=(p,r,c,a=0)=>api.box(p,r,c,a),L=(a,b,r,s,c)=>api.limb(a,b,r,s,c);
 const T=(a,b,r,c)=>api.tip?api.tip(a,b,r,c):L(a,b,r,.002,c);
 const geom=!api.low&&(typeof api.mesh==='function'||typeof api.panel==='function');
 const panel=(c,o,d,col,a=0)=>geom&&!!api.panel&&(api.panel(c,o,d,col,a),true);
 const loft=(at,rings,c,N=15)=>geom&&skinLoft(api,at,rings,c,N);
 const flex=(nodes,radii,c,N=11)=>geom&&flexTube(api,nodes,radii,c,N);
 const band=(at,width,y,rise,c)=>{
  if(!geom||!api.mesh)return false;
  const cols=12,V=[],F=[];
  for(let i=0;i<=cols;i++){
   const q=i/cols*2-1,x=q*width,z=.146-.063*q*q;
   V.push(at(x,y+.014*q,z),at(x,y+rise+.014*q,z-.003));
   if(i){const j=i*2;F.push([j-2,j,j+1,j-1]);}
  }
  return submit(api,V,F,c,false);
 };
 const leaf=(at,w,h,d,c,bend)=>geom&&petalSolid(api,at,w,h,d,c,bend);
 const plate=(shape,c,d)=>geom&&sheet(api,shape,c,d);
 const plume=(a,b,w,d,c,curve=0)=>{
  const v=sub(b,a),h=Math.hypot(v[0],v[1]),ra=Math.atan2(v[1],v[0])-PI/2;
  if(!leaf((x,y,z)=>add(a,add(rZ([x,y,z],ra),[0,0,v[2]*y/Math.max(.001,h)])),w,h,d,c,curve))T(a,b,w,c);
 };
 const gem=(p,r,c)=>{
  E(p,[r,r,.37*r],GOLD);
  const q=(x,y,z)=>turn(p,x*r,y*r,z*r);
  const set=[q(0,-.71,.245),q(.58,-.30,.245),q(.68,.25,.245),q(.15,.70,.245),q(-.61,.44,.245),q(-.69,-.22,.245)];
  if(!plate(set,c,r*.35))E(q(.002,.003,.36),[r*.61,r*.64,r*.36],c);
  E(q(.14,.17,.57),[r*.14,r*.14,r*.055],TRIM);
 };
 const lotus=(p,w,height,d,c,second,turnZ=0)=>{
  const v=(x,y,z)=>add(p,rZ([x,y,z],turnZ));
  for(const side of [-1,1]){
   plume(v(side*w*.12,0,0),v(side*w*.47,height*.63,d*.15),w*.23,d*.63,second,side*w*.045);
  }
  plume(v(0,0,d*.20),v(0,height,d*.27),w*.27,d,c,-w*.07);
 };
 return {E,B,L,T,gem,loft,flex,leaf,plate,panel,plume,lotus,band,geom};
}
function crown(A,h,tall,cfg,id){
 const {E,L,T,gem,loft,plume,lotus}=A, ch=id==='golem',sage=id==='npc_r',fine=ch||sage?BRONZE:TRIM;
 E(h(0,.069,-.019),[.145,.047,.126],cfg.hair);
 if(!loft(h,[
  [.068,.142,.122,0,-.009],[.077,.154,.128,0,-.014],[.092,.151,.122,0,-.016],
  [.110,.116,.104,.001,-.020],[.117,.117,.098,0,-.022],[.144,.086,.074,-.003,-.027],
  [.152,.088,.067,-.004,-.031],[.171,.050,.054,-.007,-.035],[.191,.037,.033,-.012,-.045],
  [Math.max(.203,tall),.011,.014,-.018,-.059],[Math.max(.218,tall+.02),.002,.003,-.032,-.074]
 ],cfg.metal,16)){
  E(h(.004,.089,-.010),[.147,.050,.123],cfg.metal);
  L(h(.016,.112,-.018),h(.001,.16,-.018),.087,.043,cfg.metal);T(h(.001,.152,-.012),h(-.024,tall,-.052),.054,cfg.metal);
 }
 for(const [y,x,d] of [[.089,.117,.104],[.132,.079,.064],[.159,.053,.046]]){
  E(h(0,y,-.020),[x+.006,.009,d+.012],fine);
 }
 for(const side of [-1,1]){
  const source=h(side*.088,.078,.044), dst=h(side*.162,.153,.001);
  plume(source,dst,.028,.020,cfg.metal,side*.015);
  plume(h(side*.110,.080,.049),h(side*.151,.120,.059),.011,.009,TRIM);
 }
 lotus(h(.019,.068,.112),.059,.052,.016,TRIM,cfg.metal,.08);
 gem(h(.018,.089,.122),ch?.026:.025,ch?cfg.detail:id==='yak'?'#ca3c42':cfg.detail);
}
function head(A,P,R,d,cfg,id){
 const {E,B,L,T,gem,loft,plate,panel,plume,lotus,band,geom}=A,style=cfg.style,u=cfg.build;
 const ctx=(x,y,z)=>add(P,rZ([x,y,z],R));
 const h=(x,y,z)=>ctx(x+d.faceX,y,z);
 const hw=.138*clamp(u,.86,1.16), ch=id==='golem', sk=id==='skel', yk=id==='yak';
 if(ch){
  E(h(-.027,-.011,-.011),[hw*.96,.118,.116],dark(cfg.skin),R);
  B(h(0,.011,.020),[hw*.91,.088,.086],cfg.skin,R);
  B(h(.040,-.070,.049),[.105,.047,.102],dark(cfg.skin),R);
  for(const [x,y,z,r,a] of [[-.101,.030,.063,.044,-.38],[-.059,-.077,.136,.047,.42],[.091,-.070,.135,.045,-.31]])B(h(x,y,z),[r,.025,.019],light(cfg.skin),R+a);
  L(h(-.04,-.044,.151),h(.027,-.068,.153),.005,.004,'#372f48');
  L(h(.039,-.062,.153),h(.119,-.045,.153),.005,.003,'#372f48');
  B(h(-.096,.062,.091),[.015,.007,.013],'#6c8a79',R+.11);
  B(h(-.115,.052,.078),[.015,.006,.012],'#8b9d82',R-.22);
  E(h(.054,.012,.099),[.105,.087,.036],light(cfg.skin),R);
 }else{
  const faceWide=hw*(style==='trade'?1.13:1.01),jaw=style==='trade'?1.12:style==='spirit'?.85:style==='sage'?.87:1.00;
  E(h(-.021,.018,-.033),[faceWide*1.06,.132,.111],yk?cfg.skin:cfg.hair,R);
  if(!loft(h,[
   [-.120,.021,.024,.033,.040],[-.108,faceWide*.40*jaw,.060,.026,.040],
   [-.077,faceWide*.74*jaw,.088,.020,.029],[-.038,faceWide*.98,.108,.013,.026],
   [.005,faceWide,.111,.006,.020],[.047,faceWide*.96,.107,.000,.020],
   [.082,faceWide*.76,.085,-.012,.012],[.110,faceWide*.39,.05,-.019,0],[.118,.008,.013,-.021,-.010]
  ],cfg.skin,20)){
   E(h(.013,-.008,.020),[faceWide,.119,.110],cfg.skin,R);
   E(h(.027,-.057,.046),[faceWide*.78*jaw,.065,.091],cfg.skin,R);
  }
  if(!sk&&!yk){
   E(h(-.108,-.014,.018),[.030,.047,.026],cfg.skin,R+.17);
   if(style==='spirit'||style==='bow'||style==='sage')E(h(-.113,-.047,.039),[.013,.017,.009],cfg.metal,R);
  }
 }
 if(sk) {
  E(h(.019,-.058,.120),[.081,.050,.048],dark(cfg.skin));
  for(let i=0;i<5;i++)B(h(-.035+i*.025,-.068,.157),[.009,.012,.011],cfg.skin,R);
 }
 if(yk){
  E(h(.071,-.055,.107),[.113,.060,.059],'#ca5552');
  E(h(.103,-.046,.155),[.078,.040,.034],cfg.skin);
  for(const x of [.01,.137])T(h(x,-.078,.151),h(x+.016,-.014,.168),.018,'#ffe4b1');
 }
 for(const side of [-1,1]){
  const ex=.033+side*.056, ez=side===1?.117:.135,ey=ch||yk||sk?1:d.blink;
  const brow=side===1?.18:-.14, eyeWidth=style==='trade'?.041:style==='spirit'?.044:style==='bow'?.040:.042;
  const depth=(x,y,z)=>h(ex+x,-.002+y*ey,ez+z);
  const skinTone=ch?dark(cfg.skin):yk?cfg.hair:dark(cfg.hair);
  const o=[depth(-eyeWidth,-.002,0),depth(-eyeWidth*.52,.020,.005),depth(eyeWidth*.28,.022,.008),
   depth(eyeWidth*.97,.008,.002),depth(eyeWidth*.58,-.016,.005),depth(-eyeWidth*.36,-.019,.005)];
  const under=[depth(-eyeWidth*1.05,-.002,-.002),depth(-eyeWidth*.56,.026,.001),depth(eyeWidth*.29,.028,.002),
   depth(eyeWidth*1.05,.009,-.004),depth(eyeWidth*.62,-.019,-.001),depth(-eyeWidth*.39,-.021,-.001)];
  const white=sk?'#392837':ch?'#393750':yk?'#f3d386':'#fff3de';
  if(!plate(under,skinTone,.004))E(depth(0,0,.002),[eyeWidth,.022*ey,.012],skinTone,R+brow);
  if(!plate(o,white,.005))E(depth(0,0,.008),[eyeWidth*.87,.017*ey,.011],white,R+brow);
  if(ey>.30){
   const pupil=ch||sk?cfg.eye:yk?'#9d3a2a':cfg.eye;
   E(depth(.011,-.003,.014),[.019,.018*ey,.008],pupil,R+brow);
   if(!sk&&!ch&&!yk)E(depth(.012,-.004,.019),[.009,.012*ey,.005],dark(pupil));
   E(depth(.016,.006,.022),[.004,.004*ey,.002],ch?cfg.detail:'#fff7e8');
  }
  const a=depth(-eyeWidth*.88,.031,0),b=depth(-eyeWidth*.10,.035,.004),c=depth(eyeWidth*.86,.046,-.002);
  L(a,b,.007,.009,skinTone);T(b,c,.009,skinTone);
 }
 if(!yk&&!sk&&!ch){
  E(h(.063,-.027,.135),[.017,.017,.014],light(cfg.skin),R-.19);
  E(h(.073,-.037,.147),[.013,.010,.010],cfg.skin,R-.19);
  if(geom)E(h(.092,-.046,.117),[.028,.013,.009],S(cfg.skin,.92),R-.13);
  L(h(.037,-.065,.136),h(.100,-.068,.142),.008,.004,style==='trade'?'#5c2c26':'#8c3c47');
  if(style==='spirit')gem(h(.057,.054,.136),.014,'#ecacdd');
  if(style==='trade'){
   for(const f of [-1,1])E(h(.035+f*.038,-.045,.141),[.038,.014,.016],cfg.hair,R+f*.18);
  }
 }
 if(['skel','yak','golem'].includes(id)){crown(A,h,ch?.171:yk?.224:.206,cfg,id);return}
 if(style==='sage'){
  E(h(.007,-.054,.112),[.116,.030,.034],cfg.hair,R);
  const arr=[[-.062,.124,-.120],[-.02,.137,-.169],[.024,.128,-.165],[.066,.126,-.141]];
  for(const [x,z,y] of arr) T(h(x,-.050,z),h(x+.032,y,z+.008),.038,cfg.hair);
  crown(A,h,.214,{...cfg,hair:'#5d4b4d'},id);return;
 }
 const flip=style==='trade';
 E(h(-.020,.079,-.012),[.142,.081,.123],cfg.hair,R-.18);
 const sweepLow=style==='spirit'?-.038:style==='bow'?-.019:.004;
 plume(h(.068,.112,.051),h(-.092,.038+sweepLow,.113),.049,.025,light(cfg.hair),-.019);
 plume(h(.093,.099,.039),h(.034,.046+sweepLow,.129),.040,.022,cfg.hair,-.009);
 plume(h(.118,.079,.032),h(.087,.028+sweepLow,.113),.028,.016,light(cfg.hair),.013);
 if(style==='blade'){
  if(!band(h,.132,.039,.026,cfg.detail))B(h(.002,.056,.105),[.125,.019,.016],cfg.detail,R+.08);
  if(geom)band(h,.116,.047,.004,'#f88560');
  plume(h(-.056,.088,.015),h(-.204,.186,-.026),.059,.040,cfg.hair,-.034);
  plume(h(-.016,.109,.023),h(-.120,.204,-.016),.061,.038,light(cfg.hair),-.042);
  plume(h(.051,.105,.014),h(-.022,.217,-.030),.050,.032,cfg.hair,.028);
  plume(h(-.112,.057,-.007),h(-.275,.026+d.flow*.14,-.068),.026,.012,cfg.detail,.027);
  plume(h(-.109,.053,-.016),h(-.218,-.024+d.flow*.12,-.079),.022,.010,dark(cfg.detail),.031);
 }else if(style==='spirit'||style==='bow'){
  E(h(-.112,.098,-.057),[.078,.064,.072],cfg.hair,R-.20);
  plume(h(-.087,.099,-.039),h(-.200,.012+d.flow*.08,-.066),.047,.028,dark(cfg.hair),.033);
  plume(h(-.144,.060,-.037),h(-.208,-.079+d.flow*.095,-.055),.039,.027,cfg.hair,.028);
  plume(h(-.050,.072,.067),h(-.091,-.078,.084),.026,.012,light(cfg.hair),.008);
  if(style==='spirit'){
   for(let i=0;i<5;i++){const a=i*TAU/5,base=h(-.079+Math.cos(a)*.012,.061+Math.sin(a)*.012,.117);
    plume(base,h(-.079+Math.cos(a)*.044,.061+Math.sin(a)*.046,.121),.018,.009,i%2?cfg.detail:'#ad73c6',.007);}
   gem(h(-.078,.062,.131),.018,'#efc57b');
   for(const j of [0,1])L(h(-.082-j*.012,.036,.11),h(-.089-j*.012,.009-j*.010,.115),.006,.004,cfg.metal);
  } else{
   lotus(h(-.089,.102,.086),.042,.057,.012,TRIM,GOLD,.32);
   L(h(-.126,.125,.044),h(-.069,.128,.082),.011,.009,GOLD);
  }
 }else{
  E(h(-.050,.135,-.017),[.077,.050,.072],light(cfg.hair),R-.21);
  if(style==='forge'){
   B(h(-.014,.053,.112),[.123,.020,.013],cfg.detail,R+.07);
   plume(h(-.118,.058,-.013),h(-.190,.018,-.035),.020,.012,cfg.detail,.015);
  }
  if(flip){
   gem(h(-.113,.033,.073),.017,cfg.detail);
   E(h(-.029,-.052,.117),[.035,.014,.012],cfg.skin);
  }
 }

}
function wWeapon(A,id,cfg,start,angle,pose,other){
 const {E,B,L,T,gem,plate,panel,lotus,geom}=A,v=(dist,ox=0,oz=0)=>add(start,rZ([dist,ox,oz],angle));
 const style=cfg.style;
 if(style==='blade'){
  L(v(-.080),v(.056),.019,.021,BRONZE);E(v(-.081),[.022,.022,.024],TRIM);
  B(v(.057),[.017,.052,.027],cfg.metal,angle);
  const shape=[[.062,-.026],[.159,-.030],[.269,-.019],[.351,.021],[.412,.097],[.354,.071],[.244,.054],[.151,.046],[.063,.043]];
  if(panel(start,shape,.020,'#dcb780',angle)){
   const ridge=[[.075,-.013],[.163,-.012],[.270,.000],[.354,.040],[.395,.087],[.253,.040],[.151,.027],[.075,.025]];
   panel(v(0,0,.016),ridge,.008,'#fff0c1',angle);gem(v(.065,.002,.040),.021,cfg.detail);
   L(v(.075,.004,.024),v(.249,.019,.024),.004,.003,light(BRONZE));
  }else{
   L(v(.063),v(.27,.01),.034,.023,'#d9b881');
   L(v(.093,.015,.017),v(.273,.027,.016),.013,.009,TRIM);
   T(v(.258,.016),v(.376,.072,.004),.027,'#fff0be');
  }
 }else if(style==='spirit'||style==='sage'){
  const c=style==='spirit'?'#885864':'#8c5d43';
  L(v(-.372,.015,-.008),v(.238),.016,.021,c);
  L(v(-.328),v(-.273),.021,.022,cfg.metal);L(v(.070),v(.104),.022,.023,cfg.metal);
  E(v(.263),[.046,.044,.038],cfg.metal);E(v(.266,.004,.028),[.027,.026,.019],style==='spirit'?'#c77bfc':'#87cbb8');
  T(v(.231,-.026),v(.300,-.075,.003),.019,cfg.metal);
  if(style==='spirit'){
   E(v(.275,-.063,.011),[.017,.029,.015],cfg.metal);
   if(pose.coil>.22)E(v(.285,.017,.059),[.023+pose.coil*.018,.026+pose.coil*.015,.023],'#ebc5ff');
  }
 }else if(style==='bow'){
  const a=[v(-.187,.049),v(-.10,.015),v(0),v(.101,.012),v(.184,.060),v(.238,.115)];
  for(let i=0;i<a.length-1;i++)L(a[i],a[i+1],i===0?.010:.015,i>=3?.007:.015,i%2?'#b9823b':'#d0a452');
  const q=pose.coil, pull=lerp(v(-.01,.105,-.015),other,clamp(.30+q*.54,.3,.84));
  L(a[0],pull,.003,.003,'#dbc9ad');L(pull,a[5],.003,.003,'#dbc9ad');
  if(q>.22){L(pull,turn(start,.225,.001,.004),.007,.005,'#d2ae72');T(turn(start,.20,.001,.004),turn(start,.26,.001,.004),.011,TRIM);}
  gem(v(0,.009,.015),.016,'#bdda84');
 }else if(style==='club'||style==='stone'||style==='forge'){
  const large=style!=='forge',dr=large?.085:.062;
  L(v(-.094),v(large?.243:.19),.028,.035,style==='stone'?'#685447':'#633c28');
  L(v(.073),v(.113),.036,.036,cfg.metal);
  if(style==='forge'){
   B(v(.205),[.047,.056,.052],'#696177',angle);
   B(v(.213,.031,.035),[.046,.026,.017],cfg.metal,angle+.07);
   B(v(.184),[.046,.056,.053],dark('#696177'),angle);
  }else{
   const top=style==='stone'?'#8e8190':'#722d31';
   E(v(.250),[dr,.069,.069],top,angle);
   L(v(.184),v(.206),dr*.71,dr*.84,cfg.metal);
   L(v(.278),v(.305),dr*.78,dr*.65,cfg.metal);
   for(const [x,y,z] of [[.236,.062,.023],[.243,-.062,.024],[.238,.011,.068],[.302,0,0]]){
    T(v(x,y,z),v(x+.030,y*1.29,z*1.38),.022,cfg.metal);
   }
  }
 }else if(style==='spear'){
  L(v(-.264),v(.221),.011,.012,'#956649');
  L(v(.135),v(.204),.018,.018,BRONZE);
  T(v(.200),v(.372),.031,'#eddcb2');T(v(.196,.007),v(.267,-.071,.002),.025,cfg.detail);
 }else if(style==='trade'){
  E(v(.045,.022,.010),[.057,.064,.050],'#a65742',angle-.33);
  L(v(.086,.018),v(.108,.018),.024,.011,cfg.metal);
  B(v(.048,.005,.055),[.019,.020,.008],cfg.metal,angle+.79);
 }
}
function human(A,id,p,cfg){
 const d=motion(id,p),{E,B,L,T,gem,loft,flex,plate,panel,plume,lotus,geom}=A,u=cfg.build,sk=id==='skel',ch=id==='golem',yk=id==='yak',big=ch||yk;
 const hip=[d.hipX,d.hipY,0],R=d.lean;
 const rig=(x,y,z)=>add(hip,rZ([x,y,z],R));
 const chest=rig(.006,.131,0),headP=rig(.014,id==='npc_m'?.330:.349,0);
 const footC=sk?'#625046':id==='npc_r'?'#7e6045':dark(cfg.cloth);
 // Alternate foot plants and elbow articulation, held props inherit the hand origin.
 for(const front of [false,true]){
  const side=front?1:-1,depth=(front?.085:-.077)*Math.sqrt(u);
  const hp=rig(front?-.030:.045,-.004,depth),foot=front?d.f:d.g;
  const fp=[foot[0],Math.max(.045,foot[1]),foot[2]*Math.sqrt(u)],k=bent(hp,fp,.207,.186,[.98,0,side*.04]);
  const baseR=(sk?.031:ch?.077:.060)*Math.sqrt(u),wr=(sk?.022:ch?.064:.045)*Math.sqrt(u);
  const upper=[hp,lerp(hp,k,.24),lerp(hp,k,.65),k],lower=[k,lerp(k,fp,.22),lerp(k,fp,.51),fp],
   cloth=front?light(cfg.cloth):dark(cfg.cloth), shin=sk?cfg.skin:front?cfg.coat:dark(cfg.coat);
  if(!flex(upper,[[baseR,baseR*.98],[baseR*1.09,baseR*.99],[baseR*.93,baseR*.79],[wr*.95,wr*.82]],cloth))
   L(hp,k,baseR,wr,cloth);
  if(!flex(lower,[[wr*.99,wr*.92],[wr*.93,wr*.89],[wr*.91,wr*.83],[wr*.73,wr*.72]],shin))
   L(k,fp,wr,wr*.79,shin);
  E(k,[wr*.83,wr*.89,wr*.85],big?cfg.metal:shin);
  if(big){
   const a=turn(k,.012,-.046,wr*.74),outline=[[-wr*.64,.046],[0,.064],[wr*.65,.049],[wr*.53,-.024],[.004,-.058],[-wr*.54,-.034]];
   if(!panel(a,outline,.014,cfg.metal,R+.10))B(a,[wr*.65,.042,.014],cfg.metal,R+.08);
   if(geom)lotus(turn(a,.002,-.032,.020),wr*.74,.048,.009,cfg.detail,TRIM,.04+R);
  }else if(!sk){
   L(lerp(k,fp,.64),lerp(k,fp,.67),wr*.91,wr*.91,dark(cfg.metal));
   L(lerp(k,fp,.73),lerp(k,fp,.76),wr*.85,wr*.84,cfg.metal);
  }
  const shoe=turn(fp,.023,-.011,0),su=Math.sqrt(u),main=front?light(cfg.metal):dark(cfg.metal);
  const f2=(x,y,z)=>turn(shoe,x*su,y,z*su);
  if(!loft(f2,[[-.034,.066,.039,.009,0],[-.028,.078,.046,.013,0],[-.013,.082,.049,.017,0],[.004,.080,.045,.017,0],[.018,.064,.037,.008,0],[.029,.038,.029,-.013,0]],footC,12))
   E(shoe,[.075*su,.035,.048*su],footC,R*.17);
  if(!sk)E(turn(fp,.048,-.002,front?.010:-.002),[.044*su,.021,.037*su],main,R*.15);
 }
 // Gold edged lamellar panels and articulated cloth around the pelvis.
 E(rig(0,-.027,0),[.112*u,.078,.095*u],dark(cfg.cloth),R);
 E(rig(0,.029,.002),[.122*u,.035,.099*u],cfg.metal,R);
 E(rig(.003,.040,.018),[.116*u,.014,.096*u],dark(cfg.metal),R);
 const hem=[[-.080,-.032,.058],[-.019,-.043,.095],[.057,-.033,.070]];
 for(let j=0;j<hem.length;j++){
  const [x,y,z]=hem[j],y2=y-.074-Math.sin(j+1)*.011,rot=R+(j-1)*.16+d.flow*.21;
  const a=rig(x*u,y,z*u),o=[[-.035*u,.058],[.032*u,.056],[.035*u,-.041],[.021*u,-.076],[-.001,-.094],[-.031*u,-.057]];
  const inside=o.map(([v,w])=>[v*.76,w*.83-.002]);
  if(!panel(a,o,.017,cfg.metal,rot)){
   B(a,[.035*u,.062,.016],cfg.metal,rot);
   T(rig(x*u,y2,z*u+.009),rig((x+.019)*u,y2-.032,z*u+.007),.020,cfg.metal);
  }
  if(!panel(turn(a,0,0,.013),inside,.012,cfg.coat,rot))B(turn(a,0,0,.013),[.023*u,.049,.013],cfg.coat,rot);
  if(geom&&j===1){
   lotus(rig(x*u,y-.040,z*u+.030),.041,.054,.008,cfg.metal,light(cfg.coat),rot);
   E(rig(x*u,y-.054,z*u+.033),[.006,.010,.005],TRIM,rot);
  }
 }
 gem(rig(.039,.034,.112*u),.032,cfg.detail);
 if(ch){
  const bevel=[[-.099,.080],[-.130,.043],[-.124,-.043],[-.081,-.101],[.082,-.096],[.120,-.037],[.129,.047],[.088,.079]];
  if(!panel(chest,bevel.map(([x,y])=>[x*u,y]),.096*u,cfg.coat,R))B(chest,[.122*u,.103,.090*u],cfg.coat,R);
  if(!panel(rig(.015,.135,.090*u),bevel.map(([x,y])=>[x*u*.82,y*.83]),.028,cfg.skin,R))B(rig(.015,.133,.088*u),[.102*u,.086,.036],cfg.skin,R);
  B(rig(-.025,.139,.131*u),[.029,.027,.012],cfg.detail,R+.79);
 }else{
  if(!loft(rig,[[.047,.089*u,.083*u,.005],[.078,.112*u,.090*u,.004],[.125,.119*u,.103*u,.004],[.164,.126*u,.101*u,.004],[.194,.113*u,.082*u,.002],[.219,.070*u,.058*u,.008],[.230,.038*u,.038*u,.012]],cfg.coat,16))
   E(chest,[.135*u,.119,.102*u],cfg.coat,R);
  if(id==='npc_m')E(rig(.022,.098,.051*u),[.108*u,.071,.072*u],light(cfg.coat),R-.11);
  else if(geom){
   const c=rig(.020,.140,.098*u),front=[[-.084,.036],[-.051,.065],[.061,.067],[.086,.027],[.063,-.036],[-.002,-.057],[-.067,-.034]];
   const border=front.map(([x,y])=>[x*u,y]);
   panel(c,border,.012,dark(cfg.metal),R);panel(turn(c,0,0,.008),border.map(([x,y])=>[x*.88,y*.86]),.010,light(cfg.coat),R);
   if(big||id==='sword')for(const j of [0,1,2]){
    const y=-.018+j*.026,ww=(.054+j*.006)*u,col=j%2?cfg.metal:light(cfg.metal);
    L(rig((.012-ww),.14+y,.111*u),rig(.032,.13+y,.130*u),.005,.006,col);
    L(rig(.032,.13+y,.130*u),rig((.020+ww),.145+y,.110*u),.006,.005,col);
   }
  }
 }
 if(sk){
  for(let j=0;j<3;j++)B(rig(.021,.103+j*.039,.106),[.085-j*.012,.010,.013],cfg.skin,R+.27);
 } else{
  L(rig(-.102*u,.075,.087*u),rig(.081*u,.220,.087*u),.028,.024,cfg.metal);
  L(rig(-.098*u,.078,.106*u),rig(.079*u,.219,.106*u),.014,.012,light(cfg.cloth));
  gem(rig(.013,.155,.120*u),big?.034:.024,cfg.detail);
 }
 if(['blade','spirit','bow','sage'].includes(cfg.style)){
  const a=rig(-.09,.198,-.094*u),b=rig(-.153,.095,-.108*u),f=rig(-.253,.028+d.flow*.12,-.103*u);
  plume(a,b,.048,.022,dark(cfg.detail),.027);
  plume(b,f,.055,.023,cfg.detail,-.027);
  plume(turn(b,.001,-.035,-.004),turn(f,.019,-.064,-.013),.028,.013,dark(cfg.detail),.044);
  if(geom)L(turn(b,0,-.006,.024),turn(f,.017,-.015,.013),.006,.004,light(cfg.detail));
 }
 if(cfg.style==='bow'){
  L(rig(-.125,.239,-.100),rig(-.153,.068,-.104),.034,.026,'#795434');
  for(let j=0;j<3;j++)T(rig(-.122-j*.017,.21,-.10),rig(-.161-j*.017,.281+j*.011,-.093),.008,cfg.metal);
 }
 L(rig(.014,.190,0),rig(.018,.272,.012),.05,.052,cfg.skin);
 for(const front of [false,true]){
  const side=front?1:-1,depth=front?.114:-.112;
  const sh=rig(front?.032:-.065,.187,depth*Math.sqrt(u)),h=front?d.a:d.b;
  const hand=[h[0]+d.hipX*.36,h[1],h[2]*Math.sqrt(u)],k=bent(sh,hand,.159,.146,[-.62,-.58,side*.50]);
  const r=(sk?.029:big?.061:.048)*Math.sqrt(u);
  const shoulder=turn(sh,.003,.012,0);
  E(shoulder,[r*1.22,r*.91,r*1.19],big?cfg.metal:dark(cfg.coat),R+side*.29);
  if(geom&&(big||id==='sword'||id==='archer')){
   const a=turn(sh,.003,.019,side>0?r*.95:r*.73),shape=[[-r*.99,.002],[-r*.56,r*.52],[r*.13,r*.66],[r*.90,r*.20],[r*.52,-r*.49],[-r*.12,-r*.65]];
   if(panel(a,shape,r*.29,cfg.metal,R+.24)){
    panel(turn(a,0,0,r*.19),shape.map(([x,y])=>[x*.74,y*.72]),r*.18,big?cfg.coat:light(cfg.coat),R+.24);
    if(side>0)lotus(turn(a,0,-r*.35,r*.35),r*1.05,r*.99,r*.20,TRIM,cfg.metal,R+.22);
   }
  }
  if(big)plume(turn(sh,-.013,.027,0),turn(sh,-.059,.083,-.033),r*.30,r*.17,cfg.metal,.013);
  if(!flex([sh,lerp(sh,k,.28),lerp(sh,k,.70),k],[[r*.75,r*.81],[r*.82,r*.85],[r*.69,r*.65],[r*.61,r*.64]],sk?cfg.skin:cfg.coat))
   L(sh,k,r*.82,r*.68,sk?cfg.skin:cfg.coat);
  const skin=front?cfg.skin:dark(cfg.skin);E(k,[r*.64,r*.65,r*.63],skin);
  if(!flex([k,lerp(k,hand,.34),lerp(k,hand,.74),hand],[[r*.63,r*.67],[r*.69,r*.66],[r*.58,r*.51],[r*.48,r*.46]],skin))
   L(k,hand,r*.70,r*.48,skin);
  L(lerp(k,hand,.61),lerp(k,hand,.71),r*.65,r*.61,cfg.metal);
  L(lerp(k,hand,.77),lerp(k,hand,.82),r*.57,r*.54,dark(cfg.metal));
  if(front){
   const angle=cfg.style==='spirit'||cfg.style==='sage'||cfg.style==='bow'?PI/2+d.prop*.67:cfg.style==='club'||cfg.style==='stone'?.85+d.prop*.86:d.prop;
   wWeapon(A,id,cfg,hand,angle,d,d.b);
  }
  E(hand,[r*.61,r*.65,r*.57],front?cfg.skin:dark(cfg.skin));
  E(turn(hand,.012,-.003,.015),[r*.34,r*.31,r*.23],light(cfg.skin));
 }
 if(geom&&id==='shaman'){
  const acc=rig(.096,.182,.099);
  E(acc,[.025,.022,.015],cfg.metal);E(turn(acc,0,0,.015),[.014,.013,.009],cfg.detail);
  for(const i of [0,1,2])plume(turn(acc,-.015+i*.016,-.017,.006),turn(acc,-.017+i*.017,-.060-i*.006,.012),.009,.006,i%2?TRIM:cfg.detail,.007);
 }
 head(A,headP,R+d.headTilt,d,cfg,id);
 if(cfg.style==='trade'){
  for(let j=0;j<6;j++){
   const x=-.012+j*.018,z=.115+j*.003,y=.202-j*.035;
   B(rig(x,y,z),[.039,.024,.012],j%2?cfg.detail:'#d399a6',R+.42);
   for(const d of [-.019,.018])B(rig(x+d,y,z+.012),[.007,.021,.004],j%2?'#eebbce':'#974772',R+.42);
  }
 }
}
function spirit(A,p){
 const {E,B,L,T,gem,loft,flex,plate,plume,lotus,geom}=A,t=p.t||0,q=clamp(p.progress??.52,0,1);
 const charge=p.state==='windup'?ease(q):0, dash=p.state==='strike'?Math.sin(PI*q)**.64:0, hurt=p.state==='hurt'?ease(q):0;
 const s=Math.sin(t*4.5+(p.seed||0)),y=.47+s*.035-.03*charge-.06*hurt,offset=dash*.12-hurt*.086;
 const f=(x,z,d=0)=>[x+offset,y+z,d], base='#57834e',green='#8fbd5e',leaf='#bad882',darken='#42683d';
 E(f(-.063,-.043,-.039),[.177,.152,.126],darken,.22+dash*.12);
 if(!loft(f,[[-.211,.037,.029,-.088,-.037],[-.178,.119,.108,-.045,-.021],[-.099,.179,.143,-.015,-.007],[-.025,.211,.165,.005,0],
  [.068,.194,.158,.024,.006],[.143,.156,.136,.018,0],[.196,.103,.096,.004,-.018],[.219,.018,.030,-.039,-.019]],green,17))
  E(f(.021,.028,.018),[.208,.239-charge*.023,.163],green,.23+dash*.17);
 E(f(.078,-.066,.083),[.131,.079,.098],leaf,.21);
 let a=f(-.117,-.098,-.064),nodes=[a],radii=[[.079,.074]];
 for(let i=0;i<5;i++){
  const k=i+1,b=f(-.131-k*.065,-.082-k*.034+Math.sin(t*6.5-k*.85)*k*.018,-.049-k*.010);
  if(!geom)L(a,b,.076-i*.011,.065-i*.010,i%2?green:base);
  nodes.push(b);radii.push([.065-i*.010,.057-i*.008]);a=b;
 }
 const tip=f(-.482,-.194+Math.sin(t*6.5-4.85)*.104,-.086);
 if(geom)flex([...nodes,tip],[...radii,[.006,.009]],base,13);
 plume(a,tip,.036,.018,green,.024);
 if(geom){
  for(const k of [0,1,2]){
   const v=f(-.028-k*.083,-.083-k*.044,.100-k*.016);
   plume(v,turn(v,-.060,-.042-k*.007,-.021),.013-k*.002,.008,light(green),.009);
  }
  lotus(f(-.024,.178,.086),.104,.100,.022,GOLD,TRIM,.10);
 }
 for(const side of [-1,1]){
  const sh=f(side*.168,-.061,side===-1?-.044:.081),hand=f(side*.242+.097*dash,-.166+.074*Math.sin(t*5+side*.76)+.063*charge,side===-1?.045:.14);
  L(sh,hand,.045,.035,side===-1?base:green);E(hand,[.056,.059,.043],side===-1?base:leaf);
 }
 E(f(.017,.065,.171),[.054,.057,.024],INK,.18+charge*.15);
 E(f(.130,.074,.151),[.052,.052,.026],INK,-.19-charge*.17);
 E(f(.035,.079,.191),[.023,.025,.012],'#fcf6ae');E(f(.147,.087,.175),[.021,.023,.012],'#fcf6ae');
 E(f(.041,.087,.198),[.008,.009,.005],'#fffbe3');E(f(.157,.092,.183),[.007,.008,.005],'#fffbe3');
 E(f(.089,-.041,.187),[.064,.045+.025*dash,.022],INK,-.16);
 E(f(.112,-.057,.193),[.024,.020,.016],'#dc7169');
 for(const x of [.063,.121])T(f(x,-.011,.202),f(x+.012,-.040,.200),.013,'#fff3b2');
 E(f(.006,.210,.008),[.139,.041,.086],GOLD);
 T(f(-.056,.209,.027),f(-.109,.309,.006),.032,GOLD);T(f(.019,.224,.040),f(-.002,.360,.013),.046,GOLD);
 T(f(.078,.213,.019),f(.146,.283,-.007),.032,TRIM);gem(f(.028,.231,.086),.035,'#d85161');
}
function firebird(A,p){
 const {E,B,L,T,gem,loft,flex,plate,plume,lotus,geom}=A,t=p.t||0,q=clamp(p.progress??.5,0,1);
 const state=p.state||'idle',f=Math.sin(t*(state==='strike'?21:13)+(p.seed||0)),dive=state==='strike'?Math.sin(q*PI):0,tilt=-dive*.33+.06*f;
 const o=[0,.46+.029*f,0],v=(x,y,z)=>add(o,rZ([x,y,z],tilt)),fire=['#f2833f','#e7503f','#f4b34c','#f8d878'];
 E(v(-.023,-.017,-.021),[.195,.127,.128],'#a33238',tilt+.10);
 if(!loft(v,[
  [-.123,.028,.060,-.006,-.010],[-.100,.114,.096,.005,0],[-.048,.158,.123,.004,0],[.010,.173,.125,-.012,0],
  [.073,.134,.106,.018,.008],[.122,.064,.070,.045,.013],[.142,.009,.015,.065,0]
 ],fire[1],15))E(v(.028,.020,.021),[.163,.105,.121],fire[1],tilt+.16);
 E(v(.068,-.045,.071),[.123,.071,.096],fire[0],tilt-.12);
 // Two hinged wings; each wing has a shoulder, canted feather roots and individual vanes.
 for(const side of [-1,1]){
  const wv=(x,y,z)=>v(x,y,side*z),a=wv(-.038,.04,.083);
  const flap=f*(side===1?.91:.79)+(side===1?.18:-.32)-dive*.19;
  const b=wv(-.095,.164+.10*flap,.201-.01*flap), c=wv(-.217,.268+.14*flap,.265);
  L(a,b,.055,.042,side===1?fire[1]:'#a84345');E(b,[.068,.053,.069],fire[0],tilt+.32);
  L(b,c,.045,.025,fire[0]);
  const fan=[[.065,.235],[-.050,.372],[-.170,.480],[-.310,.522],[-.430,.455],[-.48,.335],[-.48,.227]];
  for(let i=0;i<7;i++){
   const j=i/6,w=lerp(b,c,j*.75),[x,y]=fan[i],end=wv(x,y+flap*(.13+.10*j),.278+.113*j),tip=lerp(w,end,.67);
   if(geom)plume(w,end,.050-.017*j,.023-.005*j,fire[i%4],.033*(1-j*.22));
   else {L(w,tip,.042-.012*j,.035-.012*j,fire[i%4]);T(tip,end,.037-.012*j,fire[i%4]);}
   if(geom&&i<5)plume(turn(lerp(w,end,.41),0,0,.013),turn(end,-.005,.011,.021),.011-.003*j,.009,fire[3],.014);
   else T(lerp(w,end,.60),turn(end,-.005,.008,.008),.016-.004*j,fire[3]);
  }
 }
 let last=v(-.158,-.022,-.031);
 for(let i=1;i<=4;i++){
  const a=i/4,b=v(-.161-i*.052,-.078-i*.028+a*.095*Math.sin(t*12-i*.92),-.018+i*.018);
  L(last,b,.056-i*.008,.050-i*.010,fire[i%4]);last=b;
 }
 for(const j of [-1,0,1])plume(last,v(-.529-abs(j)*.016,-.172+j*.092+.078*Math.sin(t*11-j),.071+j*.048),.050,.023,fire[(j+4)%4],j*.032);
 E(v(.114,.063,.014),[.139,.101,.093],fire[0],tilt-.20);
 E(v(.161,.083,.068),[.086,.060,.057],fire[2],tilt-.08);
 E(v(.177,.103,.104),[.034,.025,.020],INK,tilt-.2);
 E(v(.190,.110,.117),[.015,.012,.012],'#fff1a8');
 T(v(.227,.054,.047),v(.332,.035+.042*dive,.066),.049,fire[3]);
 T(v(.233,.055,.056),v(.296,.013+.041*dive,.062),.026,'#8a4232');
 for(let i=0;i<4;i++)plume(v(.113-i*.033,.121,.003-i*.009),v(.120-i*.075,.282-i*.020,.008-i*.023),.037-i*.005,.017,i===0?fire[3]:fire[i%4],-.025);
 if(geom)lotus(v(.115,.028,.112),.095,.072,.013,fire[3],fire[2],-.27);
 for(const z of [.089,-.055]){
  const k=v(.043,-.107,z),claw=v(.077+.051*dive,-.160-.036*dive,z);
  L(k,claw,.019,.014,fire[2]);for(const dz of [-.024,0,.020])T(turn(claw,0,0,dz),turn(claw,.058,-.049,dz+.004),.010,fire[3]);
 }
}
const abs=Math.abs;
function build(id,p,api){
 if(!api||!ids.includes(id))return false;
 const pose=p||{},A=brush(Object.assign({low:!!pose.low},api));
 if(id==='bird')firebird(A,pose);
 else if(id==='ghost')spirit(A,pose);
 else human(A,id,pose,cast[id]);
 return true;
}
const lib=Object.freeze({build,ids,motion});
if(typeof module==='object'&&module.exports)module.exports=lib;else root.MahaCast3D=lib;
})(typeof globalThis==='object'?globalThis:this);
