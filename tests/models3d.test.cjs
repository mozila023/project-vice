const {test}=require('node:test'),assert=require('node:assert/strict');
const renderer=require('../models3d');
test('depth projects on-screen size and floor',()=>{
 const ref=renderer.project([1,0,0]),near=renderer.project([1,0,.8]),far=renderer.project([1,0,-.8]);
 assert(near[0]>ref[0]&&ref[0]>far[0]);assert(near[1]>ref[1]&&ref[1]>far[1]);
});
test('geometry produces culled, finite lit surfaces with detail tiers',()=>{
 const make=low=>{
  const m=renderer.collector(low);m.box([0,.5,0],[.27,.16,.13],'#cc8844');m.ellipsoid([0,.8,0],[.18,.17,.13],'#a36');m.limb([0,.3,.1],[.3,1,.2],.07,.04,'#65bb99');return m.faces;
 };
 const high=make(false),low=make(true);
 assert(high.length>low.length&&low.length>10);
 assert(high.every(f=>Number.isFinite(f.depth)&&f.pts.every(a=>a.every(Number.isFinite))));
 assert(new Set(high.map(f=>f.fill)).size>8);
});
test('beveled panels and custom sculpted mesh emit valid projected surfaces and smooth vertex normals',()=>{
 const m=renderer.collector(false,undefined,true);
 m.panel([0,.5,0],[[-.3,0],[0,-.13],[.37,0],[0,.17]],.046,'#e1b96a',.1);
 const count=m.faces.length;
 m.mesh([[-.14,.75,.01],[.14,.75,.01],[0,1.01,.08]],[[0,1,2]],'#df967a',[[0,0,1],[0,.3,.954],[.22,.23,.946]]);
 assert(count>=4);
 assert(m.faces.length>count);
 assert(m.faces.every(f=>f.pts.length===f.n.length&&f.n.flat().every(Number.isFinite)));
});
test('software depth raster shades across faces and draws nearer color regardless of draw order',()=>{
 const m=renderer.collector(false,undefined,true);
 m.mesh([[-.25,.1,.2],[.25,.1,.2],[0,.65,.2]],[[0,1,2]],'#df2723',[[0,0,1],[0,.7,.7],[.9,0,.42]]);
 m.mesh([[-.25,.1,-.21],[.25,.1,-.21],[0,.65,-.21]],[[0,1,2]],'#2686df');
 let image;
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:i=>image=i};
 assert(renderer.software(ctx,m.faces,-90,-120,180,150,1,null));
 const unique=new Set();for(let i=0;i<image.data.length;i+=4)if(image.data[i+3])unique.add(image.data.slice(i,i+3).join(','));
 assert(unique.size>30);
 const center=4*(67*180+95);assert(image.data[center]>image.data[center+2]);
});
test('all eleven sculpted characters build custom geometry with finite projected normals',()=>{
 const model=require('../cast3d');
 for(const id of ['sword','shaman','archer','npc_s','npc_m','npc_r','ghost','bird','skel','yak','golem']){
  for(const state of ['idle','run','strike','windup','work']){
   const m=renderer.collector(false,undefined,true);model.build(id,{t:.47,progress:.63,speed:170,grounded:true,state},m);
   assert(m.faces.length>45&&m.faces.length<5500,id);
   assert(m.faces.every(f=>f.pts.flat().every(Number.isFinite)&&f.n.flat().every(Number.isFinite)),id);
  }
 }
});
