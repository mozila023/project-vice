/* Two original cel-shaded 3D sculpts for the MAHA COMBO direction test.
   x = forward, y = vertical, z = camera; no bitmap skins or cutout pieces. */
((root)=>{
'use strict';
const ids=Object.freeze(['sword','yak']);
const limit=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const length=v=>Math.hypot(...v),norm=v=>v.map(x=>x/(length(v)||1)),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const scale=(v,k)=>v.map(x=>x*k),rz=(p,s)=>[p[0]*Math.cos(s)-p[1]*Math.sin(s),p[0]*Math.sin(s)+p[1]*Math.cos(s),p[2]];
const ink='#17182c',gold='#eebb68';
const cloth=['#101c39','#304873','#a43147','#e17865','#f8ddad'];
const demon=['#351527','#842c46','#bc4553','#e27b72','#efaf94'];
function elbow(a,b,sign){
 const t=norm(sub(b,a)),l=length(sub(b,a)),v=[-.68,-.48,sign*.7],j=norm(sub(v,scale(t,dot(v,t))));
 return add(lerp(a,b,.51),scale(j,Math.sqrt(Math.max(0,.144*.144-Math.min(.143,l*.5)**2))));
}
function ringSurface(api,make,profile,color,n=20){
 const v=[],normals=[],faces=[];
 for(let k=0;k<profile.length;k++){
  const [y,rx,rz,dx=0,dz=0]=profile[k],a=profile[Math.max(0,k-1)],b=profile[Math.min(profile.length-1,k+1)];
  const drx=(b[1]-a[1])/Math.max(.001,b[0]-a[0]),drz=(b[2]-a[2])/Math.max(.001,b[0]-a[0]);
  const center=make(dx,y,dz);
  for(let i=0;i<n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);
   v.push(make(dx+rx*c,y,dz+rz*s));
   const z=make(dx+c,y-(drx*c*c+drz*s*s),dz+s);normals.push(norm(sub(z,center)));
  }
 }
 for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n;faces.push([j*n+i,(j+1)*n+i,(j+1)*n+k,j*n+k]);}
 api.mesh(v,faces,color,normals);
}
function boldLeaf(A,at,outline,depth,color,angle=0){
 A.panel(at,outline,depth,color,angle);
}
const leaf=w=>[[0,-w*.76],[w*.49,-w*.06],[w*.35,w*.34],[0,w*.72],[-w*.36,w*.34],[-w*.49,-w*.06]];
function build(id,p,A){
 if(!ids.includes(id)||!A?.mesh||!A.panel)return false;
 const d=root.MahaCast3D?.motion?.(id,p)||{};
 const yak=id==='yak',state=p?.state||'idle',t=p?.t||0,low=!!p?.low;
 const E=A.ellipsoid,L=A.limb,T=A.tip,B=A.box;
 const hipY=limit(d.hipY||.438,.29,.51),hipX=d.hipX||0,angle=(d.lean||0)*.84;
 const torsoW=yak?1.40:1;
 const rig=(x,y,z)=>add([hipX,hipY,0],rz([x*torsoW,y,z*torsoW],angle));
 const H=rig(.013,yak?.362:.401,0);
 const hf=yak?.16:.125,hr=yak?.125:.104,he=yak?.142:.137;
 const tilt=angle+(d.headTilt||0)*.72;
 const h=(x,y,z)=>add(H,rz([x,y,z],tilt));
 const armor=yak?demon[0]:cloth[0],plate=yak?demon[1]:cloth[1],red=yak?'#bf4a5c':cloth[2],fine=yak?'#e1ac63':'#f4d088';
 const skin=yak?demon[2]:'#efb18d',liner=yak?'#3e1626':'#57313d',strap=yak?'#58243d':'#651d38';
 const alt=(A1,B1,r,c)=>{L(A1,B1,r*.88,r*.70,c);E(A1,[r*.84,r*.86,r*.82],c);};
 // Boots, fabric and projecting knee guards. Two chains preserve movement and spacing.
 for(const s of [-1,1]){
  const z=s*(yak?.116:.076),f=s===1?d.f:d.g,ox=state==='idle'?s*(yak?.097:.076):(f?.[0]||s*.09),fy=limit(f?.[1]??.046,.025,.30);
  const toe= [ox+.048,fy-.018,z+.017],foot=[ox,fy+.01,z],hip=rig(s*.063,.00,s*.068);
  const kn=elbow(hip,foot,s);kn[0]+=.05;
  L(hip,kn,yak?.076:.050,yak?.060:.039,armor);L(kn,foot,yak?.057:.037,yak?.045:.026,plate);
  E(foot,[yak?.071:.050,.049,.043],armor);E(toe,[yak?.096:.078,.032,.052],armor);
  B(add(toe,[0,-.020,0]),[yak?.089:.072,.014,.046],ink,.02);
  boldLeaf(A,add(kn,[.008,0,.042]),leaf(yak?.078:.057),.010,fine,.12);
  L(lerp(kn,foot,.68),lerp(kn,foot,.70),.038,.038,fine);
  for(const q of [0,.015])L(add(toe,[.016,q,.042]),add(toe,[.062,q,.039]),.004,.003,plate);
 }
 ringSurface(A,rig,[[.03,.125,.085],[.063,.144,.093],[.136,.107,.085],[.215,.136,.094],[.249,.141,.074],[.28,.112,.061],[.300,.060,.042]],armor,low?12:20);
 L(rig(0,.028,0),rig(0,.056,0),.145,.145,strap);
 L(rig(0,.048,0),rig(0,.060,0),.148,.147,fine);
 // Tiered hanging cloth panels: narrow trim, internal piping and an alternating front silhouette.
 const fa=state==='dodge'?.10:(d.flow||0)*.11;
 for(const s of [-1,1]){
  const c=rig(s*.091,-.052,.070),poly=[[-.065,.09],[.052,.083],[.059,-.075],[.006,-.132],[-.038,-.079]];
  boldLeaf(A,c,poly,.024,armor,angle+s*.25+fa);
  const f=add(c,[0,.002,.027]);
  boldLeaf(A,f,poly.map(([x,y])=>[x*.83,y*.87]),.010,red,angle+s*.25+fa);
  boldLeaf(A,add(f,[0,-.024,.015]),leaf(.047),.006,fine,angle+s*.25+fa);
 }
 boldLeaf(A,rig(.015,.063,.103),leaf(.055),.013,fine,angle+.19);
 E(rig(.015,.064,.129),[.017,.018,.009],yak?'#c23e52':'#7ed8d1');
 // Chest plates widen at the shoulder and taper towards the waist.
 const bib=[[-.115,.088],[-.045,.115],[.069,.104],[.114,.065],[.066,-.078],[-.010,-.115],[-.085,-.044]];
 boldLeaf(A,rig(0,.184,.079),bib,.023,plate,angle);
 boldLeaf(A,rig(.011,.181,.109),bib.map(([x,y])=>[x*.83,y*.83]),.012,yak?'#571f37':'#233653',angle);
 const cut=yak?3:2;
 for(let k=0;k<cut;k++)for(const s of [-1,1]){
  const u=rig(s*(.025+k*.025),.181-k*.022,.129);
  const v=rig(s*(.072+k*.017),.219-k*.022,.109);
  L(u,v,.006,.003,fine);
 }
 boldLeaf(A,rig(0,.199,.139),leaf(yak?.071:.056),.009,fine,angle);
 boldLeaf(A,rig(0,.197,.152),leaf(yak?.042:.035),.007,yak?'#ba4956':'#c24859',angle);
 E(rig(.002,.214,.166),[.010,.011,.006],'#ffca9d');
 // Silk scarf folds become a hooked cape on the yak.
 const scarf=rig(-.089,.259,-.029);
 for(const [k,z] of [[0,-.033],[1,-.064]]){
  const tail=rig(-(yak?.272:.315)-Math.abs(fa)*.26,.115+k*.063+fa,z);
  const mid=lerp(scarf,tail,.52);mid[1]+=.032;
  alt(scarf,mid,.031-k*.004,red);T(mid,tail,.033-k*.004,k?strap:red);
  L(lerp(mid,tail,.14),lerp(mid,tail,.77),.004,.002,'#f9a17b');
 }
 L(rig(0,.265,0),rig(.009,.341,.004),.053,.047,skin);
 // Articulated arms, tattoos/forearm plating and weapon.
 for(const s of [-1,1]){
  const sh=rig(s*.079,.229,s*(yak?.124:.092));
  const hand=(s===1?d.a:d.b)||[s*.15,.47,s*.10],ha=[hand[0]+hipX*.23,hand[1]+(yak?.022:0),hand[2]*(yak?1.24:1)];
  const j=elbow(sh,ha,s),k=yak?1.32:1;
  L(sh,j,.051*k,.035*k,armor);E(j,[.032*k,.039*k,.034*k],skin);
  L(j,ha,.037*k,.026*k,skin);
  const a=lerp(j,ha,.40),b=lerp(j,ha,.78);
  L(a,b,.044*k,.033*k,plate);L(lerp(a,b,.09),lerp(a,b,.12),.045*k,.045*k,fine);
  const kV=add(sh,[s*.003,.006,s===1?.029:-.015]);
  E(kV,[.071*k,.052*k,.060*k],plate,angle+s*.18);
  if(s===1){
   const shp=yak?[[-.080,.026],[-.033,.077],[.038,.062],[.089,.032],[.042,-.051],[-.024,-.043]]:[[-.065,.026],[-.038,.054],[.038,.048],[.066,.016],[.021,-.044],[-.029,-.035]];
   boldLeaf(A,add(kV,[0,.001,.040]),shp,.013,fine,angle+.14);
   boldLeaf(A,add(kV,[0,.003,.056]),shp.map(([x,y])=>[x*.78,y*.77]),.009,yak?red:plate,angle+.14);
   // Guard tassel lies against the arm rather than floating.
   L(add(kV,[.037,-.026,.047]),add(kV,[.041,-.084,.046]),.006,.003,red);
   if(yak){
    const ang=.58+(d.prop||0)*.72,from=add(ha,rz([-.035,0,0],ang)),to=add(ha,rz([.323,0,0],ang));
    L(from,to,.021,.028,'#482538');
    for(let i=0;i<5;i++){
     const a=lerp(from,to,.38+i*.116);L(lerp(from,to,.36+i*.116),a,.028,.029,fine);
    }
    const cap=lerp(from,to,.86);
    E(cap,[.080,.063,.058],plate,ang);
    for(const [dx,dy] of [[.073,.010],[.016,.073],[-.022,-.079],[.070,-.043]]){
     T(cap,add(cap,rz([dx,dy,.053],ang)),.025,fine);
    }
    boldLeaf(A,add(cap,[0,0,.054]),leaf(.039),.009,'#df6f77',ang);
   }else{
    const ang=-.17+(d.prop||0)*.89;
    const po=(x,y,z)=>add(ha,rz([x,y,z],ang));
    L(po(-.090,0,0),po(.039,0,0),.016,.016,'#412141');
    for(let i=0;i<6;i++){const x=-.081+i*.018;L(po(x,.003,0),po(x+.006,.003,0),.017,.017,red);}
    E(po(-.095,0,0),[.019,.023,.022],fine);
    boldLeaf(A,po(.043,0,0),[[-.02,.048],[.013,.057],[.020,.027],[.015,-.048],[-.02,-.051]],.023,fine,ang);
    const blade=[[.052,-.017],[.156,-.021],[.281,-.011],[.396,.027],[.462,.084],[.400,.048],[.262,.023],[.137,.021],[.053,.016]];
    boldLeaf(A,ha,blade,.015,'#7893b6',ang);
    boldLeaf(A,po(0,0,.020),[[.051,-.009],[.161,-.013],[.284,-.004],[.394,.034],[.453,.078],[.350,.028],[.242,.010],[.141,.005],[.051,.010]],.004,'#f4ead0',ang);
    L(po(.059,.011,.020),po(.231,.020,.018),.003,.002,fine);
   }
  }
  E(ha,[.032*k,.032*k,.030*k],skin);
  E(add(ha,[.013,.003,.019]),[.016*k,.020*k,.016*k],skin);
 }
 // A pointed jaw, recessed sockets, cut brows and nose/mouth surface at the camera side.
 const profile=[[-he*.93,.030,.049,.014,.025],[-he*.77,.052,hr*.63,.020,.019],[-he*.48,hf*.71,hr*.85,.008,.014],[-he*.13,hf*.95,hr,.001,.007],[he*.23,hf,hr*.98,0,0],[he*.60,hf*.89,hr*.84,-.003,-.003],[he*.88,hf*.60,hr*.60,-.004,-.005],[he*.99,.011,.016,0,-.008]];
 ringSurface(A,h,profile,skin,low?12:22);
 for(const s of [-1,1]){
  E(h(s*hf*.87,-.034,.017),[.025,.051,.030],skin);
  E(h(s*hf*.94,-.034,.036),[.013,.033,.014],yak?liner:'#b75660');
 }
 const lift=state==='hurt'?-.014:state==='strike'||state==='windup'?.006:.002;
 for(const s of [-1,1]){
  const shift=s*.055+.022,ey=.004+lift,ez=hr+(s===-1?.008:-.005),eye=yak?.048:.036;
  const center=h(shift,ey,ez);
  const shape=[[-eye,-.001],[-eye*.68,.014],[eye*.67,.016],[eye,.006],[eye*.48,-.015],[-eye*.52,-.012]];
  boldLeaf(A,center,shape,.010,liner,tilt+s*.14);
  const hi=h(shift+eye*.035,ey+.001,ez+.010);
  boldLeaf(A,hi,shape.map(([x,y])=>[x*.78,y*.78]),.004,yak?'#ffe4ac':'#fff0dc',tilt+s*.14);
  E(h(shift+.008,ey,ez+.018),[.013,.018,.007],yak?'#ed963e':'#8b6daf');
  E(h(shift+.009,ey-.002,ez+.022),[.007,.011,.005],ink);
  E(h(shift+.012,ey+.006,ez+.028),[.003,.004,.003],'#fff3ce');
  boldLeaf(A,h(shift,ey+.023,ez+.009),[[-eye,-.002],[-eye*.68,.007],[eye*.92,.003],[eye*.92,-.007],[-eye*.25,-.009]],.005,ink,tilt+(yak?s*.40:s*.20));
 }
 E(h(.047,-.030,hr+.012),[yak?.024:.014,.019,.018],yak?demon[3]:'#e99f83',tilt-.40);
 L(h(.021,-.064,hr+.006),h(.067,-.065,hr+.004),.005,.003,liner);
 if(yak){
  for(const s of [-1,1]){
   const v=h(s*.087,-.070,hr*.79);
   L(v,h(s*.093,-.038,hr*.92),.015,.014,'#f8dfac');T(h(s*.093,-.038,hr*.92),h(s*.069,-.014,hr*.94),.014,'#fff0cf');
  }
  for(const s of [-1,1]){
   const base=h(s*.10,.076,-.025);L(base,h(s*.129,.151,-.029),.036,.025,fine);
   T(h(s*.129,.151,-.029),h(s*.140,.215,-.046),.025,'#f3d489');
  }
  ringSurface(A,h,[[.051,.144,.11],[.077,.158,.12],[.103,.127,.092],[.130,.08,.060],[.151,.038,.035],[.184,.008,.009]],armor,low?10:16);
  L(h(0,.071,0),h(0,.079,0),.161,.155,fine);
  boldLeaf(A,h(0,.122,.100),[[0,-.045],[.038,-.009],[.052,.035],[.012,.062],[0,.097],[-.015,.061],[-.054,.035],[-.036,-.006]],.010,fine,tilt);
  E(h(0,.124,.117),[.017,.022,.010],'#dd8273');
 }else{
  // Blade-shaped hair and a clean, asymmetric silhouette, not a bowl/helmet.
  const mane='#1d233c',gleam='#475175';
  ringSurface(A,h,[[.019,.138,.119,0,-.014],[.033,.142,.122,0,-.016],[.063,.141,.120,0,-.018],[.090,.129,.110,-.009,-.021],[.135,.098,.082,-.022,-.026],[.179,.036,.045,-.051,-.026]],mane,low?11:19);
  for(const [x,y,z,ax,ay,az,r,col] of [
   [-.083,.069,.012,-.199,.125,-.049,.043,mane],[-.043,.103,.028,-.147,.202,-.027,.047,gleam],[.009,.120,.032,-.054,.217,-.013,.039,mane],
   [.057,.105,.044,.154,.113,.018,.035,gleam],[.092,.067,.055,.132,.031,.068,.032,mane],
   [-.097,.061,.081,-.111,-.037,.082,.030,mane]
  ])T(h(x,y,z),h(ax,ay,az),r,col);
  boldLeaf(A,h(-.005,.037,.103),[[-.135,-.008],[-.075,.018],[.120,.008],[.129,-.010],[-.088,-.021]],.011,red,tilt);
  L(h(-.108,.040,.121),h(.114,.038,.115),.004,.003,'#f5a67e');
 }
 return true;
}
const api=Object.freeze({build,ids});
if(typeof module==='object'&&module.exports)module.exports=api;else root.MahaAnime=api;
})(typeof globalThis==='object'?globalThis:this);
