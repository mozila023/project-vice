const assert=require('node:assert/strict');
const test=require('node:test');
const {draw,project}=require('../stage3d.js');
test('feet project exactly onto the world floor at the actor depth',()=>{
 const view={f:990,mid:480,camera:1390,hor:248.4,ground:470};
 assert.deepEqual(project(1230,0,0,view),[320,470,1]);
 const near=project(1230,0,-100,view),back=project(1230,0,400,view);
 assert(near[1]>470&&back[1]<470&&near[2]>1&&back[2]<1);
 assert(project(1230,67,400,view)[1]<back[1]);
});
function canvas(){
 const ops=[],grad={addColorStop(){}};let depth=0;
 return {ops,globalAlpha:1,save(){depth++;},restore(){depth--;},get depth(){return depth;},createLinearGradient(){return grad;},createRadialGradient(){return grad;},
 beginPath(){},closePath(){},fill(){},stroke(){},moveTo(x,y){ops.push([x,y]);},lineTo(x,y){ops.push([x,y]);},drawImage(){},arc(x,y,r){ops.push([x,y,r]);},
 scale(x,y){ops.push([x,y]);},translate(x,y){ops.push([x,y]);},fillRect(x,y,w,h){ops.push([x,y,w,h]);}
 };
}
test('every backdrop renders finite perspective geometry and balances transform stack',()=>{
 for(const key of ['bg','bg_forest','bg_ruins','bg_sky','town','unknown']){
  for(const [camX,low] of [[0,false],[1218,true],[7060,false]]){
   const ctx=canvas();draw(ctx,{image:undefined,key,t:12.3,camX,worldW:8000,width:960,height:540,ground:470,low});
   assert.equal(ctx.depth,0);assert(ctx.ops.length>200);assert(ctx.ops.flat().every(Number.isFinite));
  }
 }
});
