/* Original solid geometry renderer for the MAHA COMBO 2.5D camera. */
((root)=>{
'use strict';
const BASE=160;
const cache=new Map(), limit=172, palette=new Map(),rgbCache=new Map();
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a,n)=>[a[0]*n,a[1]*n,a[2]*n];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/Math.max(1e-9,Math.hypot(...a)));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const vLight=unit([-.6,.94,.94]),look=unit([.05,.21,1]);
const peak=unit([-.38,.48,1]),TAU=Math.PI*2;
function toRGB(x){if(rgbCache.has(x))return rgbCache.get(x);const s=String(x).replace(/^#/,'');if(!/^[a-f\d]{3}([a-f\d]{3})?$/i.test(s))return [170,140,132];const a=s.length===3?s.replace(/./g,m=>m+m):s;const v=[0,2,4].map(i=>parseInt(a.slice(i,i+2),16));rgbCache.set(x,v);return v;}
function shade(color,n,tint){
 const l=Math.round(22*Math.max(0,dot(n,vLight)));
 const hi=Math.round(12*Math.pow(Math.max(0,dot(n,peak)),9));
 const rim=dot(n,look)<.32?1:0, k=[color,l,hi,rim,tint||''].join('|');
 if(palette.has(k))return palette.get(k);
 const col=toRGB(color),mark=tint?toRGB(tint):null,f=.37+l*.031,metal=col[0]>148&&col[1]>89&&col[2]<col[1]*.74,warp=hi*(metal?3.23:2.03);
 const mixed=col.map((v,i)=>{
  const contrast=(v/255)**.83*255, bounce=rim?[9,13,26][i]:[4,6,12][i], warm=[1.03,.98,.92][i];
  const light=contrast*f*warm+warp*(i===2?.71:1)+bounce;
  return Math.round(clamp(mark?mark[i]*.62+light*.38:light,0,255));
 });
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
  if(center&&dot(n,sub(points[0],center))<0)n=mul(n,-1);
  if(dot(n,look)<-.014)return;
  const pts=points.map(project);const depth=pts.reduce((n,v)=>n+v[2],0)/pts.length;
  if(gpu)faces.push({pts,n:smooth||pts.map(()=>n),color});else faces.push({pts,depth,fill:shade(color,n,tint),soft});
 }
 function primitive(c,r,rot){const ca=Math.cos(rot),sa=Math.sin(rot);return ([x,y,z])=>[c[0]+ca*x-sa*y,c[1]+sa*x+ca*y,c[2]+z];}
 function ellipsoid(c,r,color,rotationZ=0){
  if(!Array.isArray(r))r=[r,r,r];
  const top=Math.max(...r),seg=top<.065?(low?5:7):top<.13?(low?7:10):(low?8:15),bands=top<.09?(low?3:4):top<.13?(low?4:5):(low?5:8);
  const map=primitive(c,r,rotationZ),rings=[],norms=[];const ca=Math.cos(rotationZ),sa=Math.sin(rotationZ);
  const pc=!gpu&&!low&&!tint&&top>.065?project(c):null;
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
  const n=Math.max(r1,r2)>.078?(low?6:10):(low?5:7),a=[],b=[],norm=[],mid=mul(plus(from,to),.5),taper=(r1-r2)/Math.max(.00001,Math.hypot(...sub(to,from)));
  for(let i=0;i<n;i++){const t=i/n*TAU,u=plus(mul(right,Math.cos(t)),mul(up,Math.sin(t)));a.push(plus(from,mul(u,r1)));b.push(plus(to,mul(u,r2)));if(gpu)norm.push(unit(plus(u,mul(axis,taper))));}
  for(let i=0;i<n;i++){const j=(i+1)%n;const nn=gpu?(r2<.0001||r1<.0001?[norm[i],norm[j],norm[i]]:[norm[i],norm[j],norm[j],norm[i]]):null;poly(r2<.0001?[a[i],a[j],b[i]]:r1<.0001?[a[i],b[j],b[i]]:[a[i],a[j],b[j],b[i]],mid,color,null,nn);}
  if(r1>0)poly(a,mid,color,mul(axis,-1));if(r2>0)poly(b,mid,color,axis);
 }
 function box(c,r,color,rotationZ=0){
  const m=primitive(c,r,rotationZ),[x,y,z]=r,pts=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]].map(m);
  for(const idx of [[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,2,6,7]])poly(idx.map(i=>pts[i]),c,color);
 }
 // Custom profile meshes from the sculptor; explicit outward winding when there are no normals.
 function mesh(vertices,facets,color,normals){
  if(!Array.isArray(vertices)||!Array.isArray(facets))return;
  for(const index of facets){
   if(index.length<3||index.some(i=>!vertices[i]))continue;
   const pts=index.map(i=>vertices[i]),ns=normals&&index.every(i=>normals[i])?index.map(i=>normals[i]):null;
   const n=ns?unit(ns.reduce(plus,[0,0,0])):null;
   poly(pts,null,color,n,ns);
  }
 }
 // Beveled extrusion for shaped plates, embroidery, weapon blades and headpieces.
 function panel(center,outline,halfDepth,color,rotationZ=0){
  if(!Array.isArray(outline)||outline.length<3||!(halfDepth>0))return;
  let path=outline;
  if(path.reduce((a,p,i)=>{const q=path[(i+1)%path.length];return a+p[0]*q[1]-p[1]*q[0]},0)<0)path=[...path].reverse();
  const n=path.length,move=primitive(center,null,rotationZ);
  const centroid=path.reduce((a,x)=>[a[0]+x[0]/n,a[1]+x[1]/n],[0,0]);
  const shells=[[-halfDepth,.85],[-halfDepth*.66,1],[halfDepth*.66,1],[halfDepth,.85]],points=[],idx=[];
  for(const [z,r] of shells)for(const [x,y] of path)points.push(move([centroid[0]+(x-centroid[0])*r,centroid[1]+(y-centroid[1])*r,z]));
  for(let k=0;k<3;k++)for(let i=0;i<n;i++){const j=(i+1)%n;idx.push([k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i]);}
  points.push(move([...centroid,halfDepth]),move([...centroid,-halfDepth]));
  for(let i=0;i<n;i++){const j=(i+1)%n;idx.push([n*4,3*n+i,3*n+j],[n*4+1,j,i]);}
  mesh(points,idx,color);
 }
 return {faces,ellipsoid,box,limb,mesh,panel,tip:(from,to,r,color)=>limb(from,to,r,0,color)};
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
// Smooth z-buffered triangle raster for browsers without WebGL.
// Colour interpolation is prelit per vertex; the frame cache keeps it off the hot path.
function softRaster(g,faces,x,y,w,h,res,tint,anime=false){
 if(!g.createImageData||!g.putImageData)return false;
 const sw=Math.ceil(w*res),sh=Math.ceil(h*res),image=g.createImageData(sw,sh),pixels=image.data,depth=new Float32Array(sw*sh);
 depth.fill(-1e6);
 const tintRGB=tint?toRGB(tint):null, memo=new Map(),lmap=new Map();
 const l1=unit([-.48,.88,.92]),l2=unit([.81,.42,.47]),halfway=unit([-.48,1.08,1.92]);
 function lit(n,hex){
  let cache=memo.get(hex);if(!cache){cache=new WeakMap();memo.set(hex,cache);}
  let hit=cache.get(n);if(hit)return hit;
  let l=lmap.get(n);
  if(!l){l=[Math.max(0,dot(n,l1)),Math.max(0,dot(n,l2)),.5+.5*n[1],Math.max(0,dot(n,halfway))**25,(1-clamp(dot(n,look),0,1))**2.4];lmap.set(n,l);}
  const base=toRGB(hex),[key,fill,sky,spec,rim]=l,metal=base[0]>145&&base[1]>85&&base[2]<base[1]*.76;
  const v=base.map((c,i)=>{
   const level=key+.19*fill+.09*sky;
   const f=anime?(level>.69?.99:level>.47?.79:.47):.31+.64*key+.16*fill+.12*sky;
   const q=clamp(c*f+(anime?(level>.47?[11,7,12][i]:[7,7,21][i]):[7,8,15][i])+[1,.79,.49][i]*spec*(metal?65:32)+[16,25,42][i]*rim,0,255);
   return tintRGB?q*.33+tintRGB[i]*.67:q;
  });
  cache.set(n,v);return v;
 }
 for(const surf of faces){
  const p=surf.pts.map(a=>[(a[0]-x)*res,(a[1]-y)*res,a[2]]);
  const c=surf.n.map(n=>lit(n,surf.color));
  for(let i=1;i<p.length-1;i++){
   const a=p[0],b=p[i],d=p[i+1],aC=c[0],bC=c[i],dC=c[i+1];
   const ax=a[0],ay=a[1],bx=b[0],by=b[1],dx=d[0],dy=d[1];
   const area=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy);if(Math.abs(area)<.013)continue;
   const ix=Math.max(0,Math.floor(Math.min(ax,bx,dx))),ex=Math.min(sw-1,Math.ceil(Math.max(ax,bx,dx)));
   const iy=Math.max(0,Math.floor(Math.min(ay,by,dy))),ey=Math.min(sh-1,Math.ceil(Math.max(ay,by,dy)));
   const axStep=(by-dy)/area,bxStep=(dy-ay)/area;
   const ayStep=(dx-bx)/area,byStep=(ax-dx)/area;
   const za=a[2]-d[2],zb=b[2]-d[2];
   const ra=aC[0]-dC[0],rb=bC[0]-dC[0],ga=aC[1]-dC[1],gb=bC[1]-dC[1],ba=aC[2]-dC[2],bb=bC[2]-dC[2];
   let ar=axStep*(ix+.5-dx)+ayStep*(iy+.5-dy),br=bxStep*(ix+.5-dx)+byStep*(iy+.5-dy);
   for(let py=iy;py<=ey;py++){
    let as=ar,bs=br,k=py*sw+ix;ar+=ayStep;br+=byStep;
    for(let px=ix;px<=ex;px++,k++,as+=axStep,bs+=bxStep){
     if(as<-.00003||bs<-.00003||as+bs>1.00003)continue;
     const z=d[2]+za*as+zb*bs;if(z<depth[k])continue;
     depth[k]=z;const pos=k*4;
     pixels[pos]=dC[0]+ra*as+rb*bs;pixels[pos+1]=dC[1]+ga*as+gb*bs;pixels[pos+2]=dC[2]+ba*as+bb*bs;pixels[pos+3]=255;
    }
   }
  }
 }
 if(anime){
  const offsets=[-1,1,-sw,sw],outline=Math.max(1,Math.round(res*.83));
  // Alpha and depth, not a CSS drop shadow: the line follows the moving mesh silhouette.
  for(let row=outline;row<sh-outline;row++)for(let col=outline;col<sw-outline;col++){
   const k=row*sw+col,j=k*4,d=depth[k];
   if(d<-999999){
    if(depth[k-outline]>-999999||depth[k+outline]>-999999||depth[k-sw*outline]>-999999||depth[k+sw*outline]>-999999){pixels[j]=18;pixels[j+1]=14;pixels[j+2]=29;pixels[j+3]=255;}
   }else if(offsets.some(o=>depth[k+o]>-999999&&d-depth[k+o]>.126)){
    pixels[j]*=.60;pixels[j+1]*=.55;pixels[j+2]*=.66;
   }
  }
 }
 g.putImageData(image,0,0);return true;
}
function baked(id,pose,tint){
 const anime=root.MahaAnimeEnabled!==false&&root.MahaAnime?.ids?.includes(id);
 const library=anime?root.MahaAnime:root.MahaCast3D;if(!library||!root.document)return null;
 pose=pose||{state:'idle',t:0};const low=!!pose.low,step=pose.step||0,v=pose.state||'idle';
 const time=Number.isFinite(pose.t)?pose.t:0;
 const resting=v==='idle'||v==='work'||v==='greet', gait=v==='run', poseRate=low?13:20;
 const freq=id==='yak'?1.32:id==='golem'?1.02:clamp(1+Math.abs(pose.speed||0)/140,1.3,3.25);
 const cyc=time*freq+(pose.seed||0)*.16;
 const tick=resting?Math.floor(time*8)%40:gait?Math.floor((cyc-Math.floor(cyc))*14):Math.floor(time*poseRate)%25;
 const at=resting?tick/8:gait?tick/14:tick/poseRate;
 const phase=Math.round(clamp(pose.progress||0,0,1)*15);
 const speed=Math.round((pose.speed||0)/100), seed=Math.floor((pose.seed||0)*2)%6;
 const key=[anime?'ink':'base',id,v,tick,phase,step%8,speed,seed,low,pose.grounded===false,tint||''].join('|');
 if(cache.has(key)){const a=cache.get(key);cache.delete(key);cache.set(key,a);return a;}
 let gp=anime?null:gpuPainter();
 const smooth=!!gp||!low||anime;
 const m=makeCollector(low,tint,smooth);
 library.build(id,{...pose,t:at,gait:gait?tick/14:pose.gait,progress:phase/15},m);
 if(!m.faces.length)return null;
 let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
 for(const {pts} of m.faces)for(const [a,b] of pts){x=Math.min(a,x);y=Math.min(b,y);right=Math.max(a,right);bottom=Math.max(b,bottom);}
 x=Math.floor(x-3);y=Math.floor(y-3);const w=Math.ceil(right+3)-x,h=Math.ceil(bottom+3)-y;
 const c=root.document.createElement('canvas'),res=low?1:1.65;
 c.width=Math.ceil(w*res);c.height=Math.ceil(h*res);
 const g=c.getContext('2d');
 if(!gp?.draw(g,m.faces,x,y,w,h,res,tint)&&!(smooth&&softRaster(g,m.faces,x,y,w,h,res,tint,anime))){
 const cast=smooth?makeCollector(low,tint):m;
 if(smooth)library.build(id,{...pose,t:at,gait:gait?tick/14:pose.gait,progress:phase/15},cast);
 g.setTransform(res,0,0,res,-x*res,-y*res);
 g.lineWidth=low?.35:.46;g.lineJoin='round';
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
    gradient.addColorStop(.34,shade(col,unit([-.08,.38,1])));
    gradient.addColorStop(.70,shade(col,unit([.43,-.21,.81])));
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
const api={draw,portrait,backend:()=>pipeline?'WebGL':'Canvas Z-buffer',software:softRaster,measure:()=>({height:BASE,width:BASE}),collector:makeCollector,project};
if(typeof module==='object'&&module.exports)module.exports=api;else root.MahaModel3D=api;
})(typeof globalThis==='object'?globalThis:this);
