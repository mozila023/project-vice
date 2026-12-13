const test=require('node:test'),assert=require('node:assert/strict');
globalThis.MahaCast3D=require('../cast3d.js');
const anime=require('../anime-cast.js'),r=require('../models3d.js');
test('two original cel meshes produce independent silhouettes throughout fight poses',()=>{
 assert.deepEqual(anime.ids,['sword','yak']);
 for(const id of anime.ids){
  let history=[];
  for(const [state,progress] of [['idle',0],['run',.32],['strike',.42],['windup',.88],['hurt',.55]]){
   const m=r.collector(false,undefined,true);
   assert(anime.build(id,{state,progress,t:.44,grounded:true,speed:220},m));
   assert(m.faces.length>200);
   assert(m.faces.every(f=>f.pts.flat().every(Number.isFinite)&&f.n.flat().every(Number.isFinite)));
   history.push(JSON.stringify(m.faces[26].pts));
  }
  assert(new Set(history).size>=3,id);
 }
});
test('cel raster renders opaque contour and dimensional shading',()=>{
 const m=r.collector(false,undefined,true);anime.build('sword',{state:'idle',t:0},m);
 let img;
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:a=>img=a};
 assert(r.software(ctx,m.faces,-100,-225,240,250,1.2,null,true));
 let count=0;for(let i=0;i<img.data.length;i+=4)if(img.data[i]===18&&img.data[i+1]===14&&img.data[i+2]===29&&img.data[i+3]===255)count++;
 assert(count>70);
});
