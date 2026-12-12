const test=require('node:test'),assert=require('node:assert/strict'),{layout}=require('../viewport.js');
const dimensions=[[320,568],[360,640],[390,844],[430,932],[768,1024],[1024,768],[667,375],[844,390],[932,430],[1920,1080],[2560,1440]];
test('desktop, tablet, Android and iPhone viewport shapes: safe area, aspect, no touch collisions',()=>{
 for(const [vw,vh] of dimensions){
  const inset={top:vw<500?24:0,left:vw>vh&&vh<500?33:0,right:vw>vh&&vh<500?23:0,bottom:vh>vw?21:9};
  const {x,y,w,h,btn,dpr,portrait}=layout({vw,vh,inset,touch:true,pixels:3});
  assert(Math.abs(w/h-16/9)<.02);assert(x>=inset.left&&y>=inset.top);
  assert(x+w<=vw-inset.right&&y+h<=vh-inset.bottom);assert(dpr<=1.45);
  for(const [key,a] of Object.entries(btn)){
   assert(a.x>=inset.left&&a.x+a.size<=vw-inset.right,key);
   assert(a.y>=inset.top&&a.y+a.size<=vh-inset.bottom,key);
   if(portrait)assert(a.y>=y+h,key);
   for(const [other,b] of Object.entries(btn)){
    if(other===key)continue;
    assert(Math.hypot(a.x+a.size/2-b.x-b.size/2,a.y+a.size/2-b.y-b.size/2)>(a.size+b.size)/2,`${vw}×${vh} ${key}/${other}`);
   }
  }
 }
});
test('low resolution reduces desktop workload; responsive size applies to small devices',()=>{
 const dimensions={vw:2048,vh:1200,pixels:2};
 const high=layout({...dimensions,quality:'high'}),low=layout({...dimensions,quality:'low'}),auto=layout({...dimensions,autoLow:true});
 assert(high.dpr>low.dpr);assert.equal(auto.dpr,low.dpr);
 assert.equal(high.w,low.w);assert.equal(high.h,low.h);
 assert(layout({vw:390,vh:844,pixels:2,touch:true}).dpr<1);
});
