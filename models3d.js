/* Original solid geometry renderer for the MAHA COMBO 2.5D camera. */
((root)=>{
'use strict';
const BASE=160;
const cache=new Map(), limit=194, palette=new Map(),rgbCache=new Map();
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a,n)=>[a[0]*n,a[1]*n,a[2]*n];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/Math.max(1e-9,Math.hypot(...a)));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const vLight=unit([-.6,.94,.94]),look=unit([.05,.21,1]);
const peak=unit([.34,.64,1]),TAU=Math.PI*2;
function toRGB(x){if(rgbCache.has(x))return rgbCache.get(x);const s=String(x).replace(/^#/,'');if(!/^[a-f\d]{3}([a-f\d]{3})?$/i.test(s))return [170,140,132];const a=s.length===3?s.replace(/./g,m=>m+m):s;const v=[0,2,4].map(i=>parseInt(a.slice(i,i+2),16));rgbCache.set(x,v);return v;}
function shade(color,n,tint){
 const l=Math.round(22*Math.max(0,dot(n,vLight)));
 const hi=Math.round(12*Math.pow(Math.max(0,dot(n,peak)),9));
 const rim=dot(n,look)<.32?1:0, k=[color,l,hi,rim,tint||''].join('|');
 if(palette.has(k))return palette.get(k);
 const col=toRGB(color),mark=tint?toRGB(tint):null,f=.37+l*.032,warp=hi*2.45;
 const mixed=col.map((v,i)=>{const light=v*f+warp+(rim?[12,16,24][i]:[3,4,9][i]);return Math.round(clamp(mark?mark[i]*.66+light*.34:light,0,255));});
 const css='rgb('+mixed.join(',')+')';if(palette.size>=9000)palette.clear();palette.set(k,css);return css;
}
function project([x,y,z]){
 const a=x+z*.19,b=y-z*.19, depth=z+y*.2-x*.07;
 const p=4.6/(4.6-depth);
 return [a*BASE*p,-b*BASE*p,depth];
}
function makeCollector(low=false,tint,gpu=false){
 const faces=[];
 function poly(points,center,color,forced,smooth,soft){
  let n=forced||unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
  if(dot(n,sub(points[0],center))<0)n=mul(n,-1);
  if(dot(n,look)<-.014)return;
  const pts=points.map(project);const depth=pts.reduce((n,v)=>n+v[2],0)/pts.length;
  if(gpu)faces.push({pts,n:smooth||pts.map(()=>n),color});else faces.push({pts,depth,fill:shade(color,n,tint),soft});
 }
 function primitive(c,r,rot){const ca=Math.cos(rot),sa=Math.sin(rot);return ([x,y,z])=>[c[0]+ca*x-sa*y,c[1]+sa*x+ca*y,c[2]+z];}
 function ellipsoid(c,r,color,rotationZ=0){
  if(!Array.isArray(r))r=[r,r,r];
  const top=Math.max(...r),seg=top<.073?(low?5:7):top<.15?(low?6:9):(low?8:12),bands=top<.10?(low?3:4):(low?4:6);
  const map=primitive(c,r,rotationZ),rings=[],norms=[];const ca=Math.cos(rotationZ),sa=Math.sin(rotationZ);
  const pc=!gpu&&!low&&!tint&&top>.08?project(c):null;
  const soft=pc?[pc[0],pc[1],BASE*top,color]:null;
  for(let k=0;k<=bands;k++){
   const a=Math.PI*k/bands;const s=Math.sin(a),cy=Math.cos(a),y=cy*r[1];const ring=[],nr=[];
   for(let i=0;i<seg;i++){const b=i/seg*TAU, u=Math.cos(b)*s,v=Math.sin(b)*s;
    ring.push(map([u*r[0],y,v*r[2]]));
    if(gpu){const nx=u/Math.max(.001,r[0]),ny=cy/Math.max(.001,r[1]);nr.push(unit([ca*nx-sa*ny,sa*nx+ca*ny,v/Math.max(.001,r[2])]));}
   }rings.push(ring);norms.push(nr);
  }
  for(let k=0;k<bands;k++)for(let i=0;i<seg;i++){
   const j=(i+1)%seg,a=rings[k][i],b=rings[k][j],d=rings[k+1][j],e=rings[k+1][i];
   const nn=gpu?(k===0?[norms[k][i],norms[k+1][j],norms[k+1][i]]:k===bands-1?[norms[k][i],norms[k][j],norms[k+1][i]]:[norms[k][i],norms[k][j],norms[k+1][j],norms[k+1][i]]):null;
   poly(k===0?[a,d,e]:k===bands-1?[a,b,e]:[a,b,d,e],c,color,null,nn,soft);
  }
 }
 function limb(from,to,r1,r2,color){
  const axis=unit(sub(to,from));if(Math.hypot(...sub(to,from))<.00001)return;
  const right=unit(cross(axis,Math.abs(axis[2])>.9?[0,1,0]:[0,0,1])),up=cross(axis,right);
  const n=Math.max(r1,r2)>.13?(low?5:8):(low?5:6),a=[],b=[],norm=[],mid=mul(plus(from,to),.5),taper=(r1-r2)/Math.max(.00001,Math.hypot(...sub(to,from)));
  for(let i=0;i<n;i++){const t=i/n*TAU,u=plus(mul(right,Math.cos(t)),mul(up,Math.sin(t)));a.push(plus(from,mul(u,r1)));b.push(plus(to,mul(u,r2)));if(gpu)norm.push(unit(plus(u,mul(axis,taper))));}
  for(let i=0;i<n;i++){const j=(i+1)%n;const nn=gpu?(r2<.0001||r1<.0001?[norm[i],norm[j],norm[i]]:[norm[i],norm[j],norm[j],norm[i]]):null;poly(r2<.0001?[a[i],a[j],b[i]]:r1<.0001?[a[i],b[j],b[i]]:[a[i],a[j],b[j],b[i]],mid,color,null,nn);}
  if(r1>0)poly(a,mid,color,mul(axis,-1));if(r2>0)poly(b,mid,color,axis);
 }
 function box(c,r,color,rotationZ=0){
  const m=primitive(c,r,rotationZ),[x,y,z]=r,pts=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]].map(m);
  for(const idx of [[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,2,6,7]])poly(idx.map(i=>pts[i]),c,color);
 }
 return {faces,ellipsoid,box,limb,tip:(from,to,r,color)=>limb(from,to,r,0,color)};
}
let pipeline;
function gpuPainter(){
 if(pipeline!==undefined)return pipeline;
 pipeline=null;
 try{
  const c=root.document.createElement('canvas');c.width=448;c.height=384;
  const gl=c.getContext('webgl',{alpha:true,depth:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
  if(!gl)return null;
  const compile=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
  const vs=compile(gl.VERTEX_SHADER,`
   attribute vec3 p; attribute vec3 normal; attribute vec3 color;
   uniform vec2 origin; uniform vec2 frame;
   varying vec3 N; varying vec3 diffuse;
   void main(){vec2 d=(p.xy-origin)/frame;gl_Position=vec4(d.x*2.0-1.0,1.0-d.y*2.0,-p.z*.38,1.0);N=normal;diffuse=color;}
  `);
  const fs=compile(gl.FRAGMENT_SHADER,`
   precision mediump float;
   varying vec3 N; varying vec3 diffuse;
   uniform vec4 tint;
   void main(){
    vec3 n=normalize(N), a=normalize(vec3(-.48,.88,.92)), b=normalize(vec3(.81,.42,.47));
    float key=max(0.0,dot(n,a)), fill=max(0.0,dot(n,b)), sky=.5+.5*n.y;
    float spec=pow(max(0.0,dot(n,normalize(a+vec3(0.0,.2,1.0)))),25.0);
    float rim=pow(1.0-clamp(dot(n,normalize(vec3(.03,.18,1.0))),0.0,1.0),2.4)*(.53+.47*sky);
    vec3 col=diffuse*(.40+.60*key+.16*fill+.10*sky)+vec3(.035,.045,.071)+vec3(1.0,.80,.50)*spec*.21+vec3(.24,.28,.46)*rim*.32;
    gl_FragColor=vec4(mix(col,tint.rgb,tint.a),1.0);
   }
  `);
  const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  gl.useProgram(program);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  const props=['p','normal','color'].map(k=>gl.getAttribLocation(program,k));
  props.forEach((loc,i)=>{gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12);});
  const origin=gl.getUniformLocation(program,'origin'),frame=gl.getUniformLocation(program,'frame'),fill=gl.getUniformLocation(program,'tint');
  let work=new Float32Array(288000);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
  pipeline={draw(g,faces,x,y,w,h,res,tint){
   if(gl.isContextLost())return false;
   const vw=Math.ceil(w*res),vh=Math.ceil(h*res);
   if(vw>c.width||vh>c.height)return false;
   let facesN=0;for(const f of faces)facesN+=Math.max(0,f.pts.length-2);
   if(facesN*27>work.length)work=new Float32Array(facesN*27*2);
   let j=0;
   for(const f of faces){const c=toRGB(f.color),p=f.pts,n=f.n,r=c[0]/255,gg=c[1]/255,b=c[2]/255;
    for(let i=1;i<p.length-1;i++)for(const k of [0,i,i+1]){
     work[j++]=p[k][0];work[j++]=p[k][1];work[j++]=p[k][2];
     work[j++]=n[k][0];work[j++]=n[k][1];work[j++]=n[k][2];work[j++]=r;work[j++]=gg;work[j++]=b;
    }
   }
   gl.viewport(0,c.height-vh,vw,vh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.bufferData(gl.ARRAY_BUFFER,work.subarray(0,j),gl.STREAM_DRAW);gl.uniform2f(origin,x,y);gl.uniform2f(frame,vw/res,vh/res);
   const m=tint?toRGB(tint):[0,0,0];gl.uniform4f(fill,m[0]/255,m[1]/255,m[2]/255,tint?.72:0);
   gl.drawArrays(gl.TRIANGLES,0,j/9);
   g.drawImage(c,0,0,vw,vh,0,0,vw,vh);return true;
  }};
 }catch{pipeline=null;}
 return pipeline;
}
function baked(id,pose,tint){
 const library=root.MahaCast3D;if(!library||!root.document)return null;
 pose=pose||{state:'idle',t:0};const low=!!pose.low,step=pose.step||0,v=pose.state||'idle';
 const time=Number.isFinite(pose.t)?pose.t:0;
 const resting=v==='idle'||v==='work'||v==='greet', gait=v==='run', poseRate=low?13:20;
 const freq=id==='yak'?1.32:id==='golem'?1.02:clamp(1+Math.abs(pose.speed||0)/140,1.3,3.25);
 const cyc=time*freq+(pose.seed||0)*.16;
 const tick=resting?Math.floor(time*8)%40:gait?Math.floor((cyc-Math.floor(cyc))*14):Math.floor(time*poseRate)%25;
 const at=resting?tick/8:gait?tick/14:tick/poseRate;
 const phase=Math.round(clamp(pose.progress||0,0,1)*15);
 const speed=Math.round((pose.speed||0)/100), seed=Math.floor((pose.seed||0)*2)%6;
 const key=[id,v,tick,phase,step%8,speed,seed,low,pose.grounded===false,tint||''].join('|');
 if(cache.has(key)){const a=cache.get(key);cache.delete(key);cache.set(key,a);return a;}
 let gp=gpuPainter();
 const m=makeCollector(low,tint,!!gp);
 library.build(id,{...pose,t:at,gait:gait?tick/14:pose.gait,progress:phase/15},m);
 if(!m.faces.length)return null;
 let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
 for(const {pts} of m.faces)for(const [a,b] of pts){x=Math.min(a,x);y=Math.min(b,y);right=Math.max(a,right);bottom=Math.max(b,bottom);}
 x=Math.floor(x-3);y=Math.floor(y-3);const w=Math.ceil(right+3)-x,h=Math.ceil(bottom+3)-y;
 const c=root.document.createElement('canvas'),res=low?1:1.5;
 c.width=Math.ceil(w*res);c.height=Math.ceil(h*res);
 const g=c.getContext('2d');
 if(!gp?.draw(g,m.faces,x,y,w,h,res,tint)){
 const cast=gp?makeCollector(low,tint):m;
 if(gp)library.build(id,{...pose,t:at,gait:gait?tick/14:pose.gait,progress:phase/15},cast);
 g.setTransform(res,0,0,res,-x*res,-y*res);
 g.lineWidth=.54;g.lineJoin='round';
 cast.faces.sort((a,b)=>a.depth-b.depth);
 const gradients=new Map();
 for(const {pts,fill,soft} of cast.faces){
  g.beginPath();for(let i=0;i<pts.length;i++)i?g.lineTo(pts[i][0],pts[i][1]):g.moveTo(pts[i][0],pts[i][1]);g.closePath();
  let ink=fill;
  if(soft&&g.createRadialGradient){
   if(!gradients.has(soft)){
    const [a,b,r,col]=soft;
    const gradient=g.createRadialGradient(a-r*.29,b-r*.35,r*.05,a,b,r*1.13);
    gradient.addColorStop(0,shade(col,unit([-.40,.75,.9])));
    gradient.addColorStop(.48,shade(col,unit([.10,.24,1])));
    gradient.addColorStop(1,shade(col,unit([.79,-.58,.06])));
    gradients.set(soft,gradient);
   }
   ink=gradients.get(soft);
  }
  g.fillStyle=g.strokeStyle=ink;g.fill();g.stroke();
 }
 }
 if(cache.size>=limit)cache.delete(cache.keys().next().value);const frame={c,x,y,w,h};cache.set(key,frame);return frame;
}
function draw(ctx,id,_images,pose,color){
 const im=baked(id,pose,color);if(!im)return false;
 ctx.drawImage(im.c,im.x,im.y,im.w,im.h);return true;
}
function portrait(ctx,id,width,height,t=0){
 const scale=Math.min((width-8)/184,(height-7)/182);
 ctx.save();ctx.translate(width/2,height-4);ctx.scale(scale,scale);
 const b=draw(ctx,id,null,{state:'idle',t,grounded:true});ctx.restore();return b;
}
const api={draw,portrait,backend:()=>pipeline?'WebGL':'Canvas',measure:()=>({height:BASE,width:BASE}),collector:makeCollector,project};
if(typeof module==='object'&&module.exports)module.exports=api;else root.MahaModel3D=api;
})(typeof globalThis==='object'?globalThis:this);
