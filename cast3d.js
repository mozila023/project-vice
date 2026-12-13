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
function brush(api){
 const E=(p,r,c,a=0)=>api.ellipsoid(p,r,c,a), B=(p,r,c,a=0)=>api.box(p,r,c,a),L=(a,b,r,s,c)=>api.limb(a,b,r,s,c);
 const T=(a,b,r,c)=>api.tip?api.tip(a,b,r,c):L(a,b,r,.002,c);
 const gem=(p,r,c)=>{E(p,[r,r,.48*r],GOLD); E(turn(p,.002,.003,r*.36),[r*.61,r*.64,r*.36],c);E(turn(p,.009,.010,r*.56),[r*.17,r*.17,r*.08],TRIM);};
 return {E,B,L,T,gem};
}
function crown(A,h,tall,cfg,id){
 const {E,B,L,T,gem}=A;
 E(h(0,.056,-.011),[.151,.043,.125],cfg.hair);
 E(h(.006,.097,-.010),[.139,.043,.120],cfg.metal);
 E(h(.008,.120,-.031),[.097,.031,.094],BRONZE);
 L(h(.018,.101,-.023),h(.001,.165,-.011),.077,.036,cfg.metal);
 T(h(.001,.156,-.012),h(-.018,tall,-.027),.047,cfg.metal);
 L(h(.002,.135,.011),h(-.009,.175,.001),.044,.026,TRIM);
 for(const side of [-1,1]){
  T(h(side*.087,.081,.033),h(side*.162,.151,.011),.029,cfg.metal);
  T(h(side*.107,.083,.045),h(side*.149,.115,.068),.020,TRIM);
 }
 if(id==='golem') B(h(.006,.079,.107),[.025,.021,.014],cfg.detail,.70);
 else gem(h(.024,.079,.107),.029,id==='yak'?'#ca3c42':cfg.detail);
}
function head(A,P,R,d,cfg,id){
 const {E,B,L,T,gem}=A,style=cfg.style,u=cfg.build;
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
  E(h(-.016,.014,-.027),[hw*(sk?1.0:1.07),.136,.108],yk?cfg.skin:cfg.hair,R);
  E(h(.016,-.004,.023),[hw*1.02,.119,.111],cfg.skin,R);
  E(h(.035,-.053,.047),[hw*.84,.070,.094],cfg.skin,R);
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
  const ex=.048+side*.050, ez=.124+(side===1?.007:-.003),ey=ch||yk||sk?1:d.blink;
  E(h(ex,-.003,ez),[.040,.027*ey,.017],sk?'#31242b':ch?'#3a354a':yk?'#ffdf85':'#fff3dd',R+side*.10);
  E(h(ex+.014,-.007,ez+.013),[yk?.014:.017,(sk?.018:.020)*ey,.012],(sk||ch||yk)?cfg.eye:cfg.eye,R);
  if(!sk&&!ch&&ey>.42)E(h(ex+.017,.002,ez+.020),[.006,.007,.004],'#fff6ea');
  else if(ch) B(h(ex+.007,-.005,ez+.009),[.014,.013,.009],cfg.detail,R);
  const brow=side===1?.19:-.14;
  B(h(ex,.030,ez+.004),[.040,.007,.010],ch?dark(cfg.skin):yk?cfg.hair:dark(cfg.hair),R+brow);
 }
 if(!yk&&!sk&&!ch){
  E(h(.105,-.028,.128),[.024,.021,.022],light(cfg.skin),R);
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
 E(h(-.017,.079,-.008),[.140,.075,.125],cfg.hair,R-.20);
 E(h(-.057,.058,.072),[.072,.057,.05],light(cfg.hair),R+.61);
 E(h(.100,.054,.070),[.063,.043,.045],cfg.hair,R-.61);
 if(style==='blade'){
  B(h(.001,.048,.103),[.131,.024,.021],cfg.detail,R+.09);
  T(h(-.062,.085,.014),h(-.187,.196,-.009),.050,cfg.hair);
  T(h(-.021,.097,.011),h(-.090,.222,-.022),.050,light(cfg.hair));
  T(h(.033,.096,.019),h(.020,.206,.014),.048,cfg.hair);
  L(h(-.112,.040,-.007),h(-.187,.022,-.045),.025,.015,cfg.detail);
  T(h(-.176,.024,-.045),h(-.256,.053+d.flow*.10,-.066),.020,cfg.detail);
 }else if(style==='spirit'||style==='bow'){
  E(h(-.11,.089,-.052),[.070,.052,.065],cfg.hair,R);
  L(h(-.113,.081,-.048),h(-.178,.021,-.068),.045,.032,cfg.hair);
  T(h(-.176,.030,-.068),h(-.207,-.041+d.flow*.065,-.056),.034,cfg.hair);
  if(style==='spirit'){
   for(let i=0;i<5;i++){const a=i*TAU/5;E(h(-.071+Math.cos(a)*.028,.070+Math.sin(a)*.028,.115),[.018,.019,.010],i%2?cfg.detail:'#ae72b7');}
   gem(h(-.072,.070,.127),.017,'#efc57b');
  } else B(h(-.068,.132,.048),[.033,.011,.026],GOLD,R+.43);
 }else{
  E(h(-.045,.132,-.013),[.073,.045,.066],light(cfg.hair),R);
  if(style==='forge')B(h(-.014,.056,.114),[.130,.024,.017],cfg.detail,R+.07);
  if(flip)gem(h(-.086,.068,.099),.022,cfg.detail);
 }
}
function wWeapon(A,id,cfg,start,angle,pose,other){
 const {E,B,L,T,gem}=A,v=(dist,ox=0,oz=0)=>add(start,rZ([dist,ox,oz],angle));
 const style=cfg.style;
 if(style==='blade'){
  L(v(-.080),v(.056),.019,.021,BRONZE);E(v(-.081),[.022,.022,.024],TRIM);
  B(v(.057),[.017,.052,.027],cfg.metal,angle);
  L(v(.063),v(.27,.01),.034,.023,'#d9b881');
  L(v(.093,.015,.017),v(.273,.027,.016),.013,.009,TRIM);
  T(v(.258,.016),v(.376,.072,.004),.027,'#fff0be');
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
 const d=motion(id,p),{E,B,L,T,gem}=A,u=cfg.build,sk=id==='skel',ch=id==='golem',yk=id==='yak',big=ch||yk;
 const hip=[d.hipX,d.hipY,0],R=d.lean;
 const rig=(x,y,z)=>add(hip,rZ([x,y,z],R));
 const chest=rig(.006,.131,0),headP=rig(.014,.339,0);
 const footC=sk?'#625046':id==='npc_r'?'#7e6045':dark(cfg.cloth);
 // Alternate foot plants and elbow articulation, held props inherit the hand origin.
 for(const front of [false,true]){
  const side=front?1:-1,depth=(front?.085:-.077)*Math.sqrt(u);
  const hp=rig(front?-.030:.045,-.004,depth),foot=front?d.f:d.g;
  const fp=[foot[0],Math.max(.045,foot[1]),foot[2]*Math.sqrt(u)],k=bent(hp,fp,.207,.186,[.98,0,side*.04]);
  const baseR=(sk?.031:ch?.077:.060)*Math.sqrt(u),wr=(sk?.022:ch?.064:.045)*Math.sqrt(u);
  L(hp,k,baseR,wr,front?light(cfg.cloth):dark(cfg.cloth));L(k,fp,wr,wr*.79,sk?cfg.skin:front?cfg.coat:dark(cfg.coat));
  E(k,[wr*.96,wr*.98,wr*.96],cfg.metal);
  if(big) B(turn(k,.016,-.046,wr*.46),[wr*.76,.049,wr*.61],cfg.metal,R+.13);
  else L(lerp(k,fp,.69),lerp(k,fp,.78),wr*.92,wr*.85,cfg.metal);
  E(turn(fp,.023,-.010,0),[.076*Math.sqrt(u),.035,.048*Math.sqrt(u)],footC,R*.18);
  E(turn(fp,.042,-.001,front?.010:-.001),[.057*Math.sqrt(u),.024,.041*Math.sqrt(u)],front?light(cfg.metal):dark(cfg.metal),R*.16);
 }
 // Gold edged lamellar panels and articulated cloth around the pelvis.
 E(rig(0,-.027,0),[.112*u,.078,.095*u],dark(cfg.cloth),R);
 E(rig(0,.029,.002),[.122*u,.035,.099*u],cfg.metal,R);
 E(rig(.003,.040,.018),[.116*u,.014,.096*u],dark(cfg.metal),R);
 const hem=[[-.063,-.052,.067],[-.003,-.035,.097],[.06,-.052,.069]];
 for(let j=0;j<hem.length;j++){
  const [x,y,z]=hem[j],y2=y-.074-Math.sin(j+1)*.011,rot=R+(j-1)*.16;
  B(rig(x*u,y,z*u),[.035*u,.062,.016],cfg.metal,rot); B(rig(x*u,y+.002,z*u+.012),[.023*u,.049,.013],cfg.coat,rot);
  T(rig(x*u,y2,z*u+.009),rig((x+.019)*u,y2-.037,z*u+.007),.023,cfg.metal);
 }
 gem(rig(.039,.034,.105*u),.030,cfg.detail);
 if(ch){
  B(chest,[.122*u,.105,.094*u],cfg.coat,R);B(rig(.015,.133,.088*u),[.102*u,.086,.037],cfg.skin,R);
  B(rig(-.025,.139,.131*u),[.029,.027,.012],cfg.detail,R+.79);
 }else {
  E(chest,[.135*u,.119,.102*u],cfg.coat,R);
  E(rig(.029,.146,.073*u),[.107*u,.087,.043*u],light(cfg.coat),R-.28);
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
  L(a,b,.035,.046,dark(cfg.detail));T(b,f,.050,cfg.detail);T(turn(b,.001,-.042,-.013),turn(f,.019,-.060,-.019),.026,dark(cfg.detail));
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
  E(sh,[r*1.32,r*.91,r*1.25],big?cfg.metal:dark(cfg.coat),R+side*.29);
  if(big){B(turn(sh,.006,.028,side*.002),[r,.019,r*.78],light(cfg.metal),R+.55);T(turn(sh,-.016,.034,0),turn(sh,-.051,.089,-.031),r*.35,cfg.metal);}
  L(sh,k,r*.82,r*.68,sk?cfg.skin:cfg.coat);E(k,[r*.72,r*.71,r*.69],front?cfg.skin:dark(cfg.skin));
  L(k,hand,r*.70,r*.48,sk?front?cfg.skin:dark(cfg.skin):front?cfg.skin:S(cfg.skin,.84));
  L(lerp(k,hand,.6),lerp(k,hand,.79),r*.67,r*.61,cfg.metal);
  if(front){
   const angle=cfg.style==='spirit'||cfg.style==='sage'||cfg.style==='bow'?PI/2+d.prop*.67:cfg.style==='club'||cfg.style==='stone'?.85+d.prop*.86:d.prop;
   wWeapon(A,id,cfg,hand,angle,d,d.b);
  }
  E(hand,[r*.61,r*.65,r*.57],front?cfg.skin:dark(cfg.skin));
  E(turn(hand,.012,-.003,.015),[r*.34,r*.31,r*.23],light(cfg.skin));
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
 const {E,B,L,T,gem}=A,t=p.t||0,q=clamp(p.progress??.52,0,1);
 const charge=p.state==='windup'?ease(q):0, dash=p.state==='strike'?Math.sin(PI*q)**.64:0, hurt=p.state==='hurt'?ease(q):0;
 const s=Math.sin(t*4.5+(p.seed||0)),y=.47+s*.035-.03*charge-.06*hurt,offset=dash*.12-hurt*.086;
 const f=(x,z,d=0)=>[x+offset,y+z,d], base='#57834e',green='#8fbd5e',leaf='#bad882',darken='#42683d';
 E(f(-.071,-.048,-.036),[.180,.170,.134],darken,.23+dash*.17);
 E(f(.018,.023,.003),[.219+dash*.033,.238-charge*.022,.165],base,.23+dash*.17);
 E(f(.061,.027,.071),[.170,.181,.112],green,.30);
 E(f(.096,-.053,.084),[.138,.083,.108],leaf,.24);
 let a=f(-.117,-.098,-.064);
 for(let i=0;i<5;i++){
  const k=i+1,b=f(-.131-k*.065,-.085-k*.038+Math.sin(t*6.5-k*.85)*k*.018,-.049-k*.010);
  L(a,b,.077-i*.012,.064-i*.011,i%2?green:base);a=b;
 }
 T(a,f(-.478,-.204+Math.sin(t*6.5-4.85)*.104,-.086),.028,green);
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
 const {E,B,L,T,gem}=A,t=p.t||0,q=clamp(p.progress??.5,0,1);
 const state=p.state||'idle',f=Math.sin(t*(state==='strike'?21:13)+(p.seed||0)),dive=state==='strike'?Math.sin(q*PI):0,tilt=-dive*.33+.06*f;
 const o=[0,.46+.029*f,0],v=(x,y,z)=>add(o,rZ([x,y,z],tilt)),fire=['#f2833f','#e7503f','#f4b34c','#f8d878'];
 E(v(-.023,-.017,-.021),[.195,.127,.128],'#a33238',tilt+.10);
 E(v(.028,.020,.021),[.163,.105,.121],fire[1],tilt+.16);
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
   L(w,tip,.042-.012*j,.035-.012*j,fire[i%4]);
   T(tip,end,.037-.012*j,fire[i%4]);
   T(lerp(w,end,.60),turn(end,-.005,.008,.008),.016-.004*j,fire[3]);
  }
 }
 let last=v(-.158,-.022,-.031);
 for(let i=1;i<=4;i++){
  const a=i/4,b=v(-.161-i*.052,-.078-i*.028+a*.095*Math.sin(t*12-i*.92),-.018+i*.018);
  L(last,b,.056-i*.008,.050-i*.010,fire[i%4]);last=b;
 }
 for(const j of [-1,0,1])T(last,v(-.449-abs(j)*.016,-.174+j*.082+.065*Math.sin(t*12-j),.071+j*.048),.040,fire[(j+4)%4]);
 E(v(.114,.063,.014),[.139,.101,.093],fire[0],tilt-.20);
 E(v(.161,.083,.068),[.086,.060,.057],fire[2],tilt-.08);
 E(v(.177,.103,.104),[.034,.025,.020],INK,tilt-.2);
 E(v(.190,.110,.117),[.015,.012,.012],'#fff1a8');
 T(v(.227,.054,.047),v(.332,.035+.042*dive,.066),.049,fire[3]);
 T(v(.233,.055,.056),v(.296,.013+.041*dive,.062),.026,'#8a4232');
 for(let i=0;i<4;i++)T(v(.113-i*.033,.121,.003-i*.009),v(.114-i*.069,.273-i*.024,.008-i*.023),.041-i*.006,i===0?fire[3]:fire[i%4]);
 for(const z of [.089,-.055]){
  const k=v(.043,-.107,z),claw=v(.077+.051*dive,-.160-.036*dive,z);
  L(k,claw,.019,.014,fire[2]);for(const dz of [-.024,0,.020])T(turn(claw,0,0,dz),turn(claw,.058,-.049,dz+.004),.010,fire[3]);
 }
}
const abs=Math.abs;
function build(id,p,api){
 if(!api||!ids.includes(id))return false;
 const A=brush(api),pose=p||{};
 if(id==='bird')firebird(A,pose);
 else if(id==='ghost')spirit(A,pose);
 else human(A,id,pose,cast[id]);
 return true;
}
const lib=Object.freeze({build,ids,motion});
if(typeof module==='object'&&module.exports)module.exports=lib;else root.MahaCast3D=lib;
})(typeof globalThis==='object'?globalThis:this);
