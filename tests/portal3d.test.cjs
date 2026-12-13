'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {draw,project}=require('../portal3d.js');
test('projected y=0,z=0 is the combat foot baseline, stone recess has visible depth',()=>{
 assert.deepEqual(project(0,0,0),[0,-0]);
 const a=project(15,30,0),b=project(15,30,29);
 assert(b[0]>a[0]&&b[1]<a[1]);
});
function stub(){
 const n=[],events=[],gr={addColorStop(){}};
 const ctx={globalAlpha:1,save(){n.push(1)},restore(){n.pop()},n,events,createLinearGradient(){return gr},createRadialGradient(){return gr}};
 return new Proxy(ctx,{
  get(o,k){if(k in o)return o[k];return (...args)=>{if(args.some(a=>typeof a==='number'))assert(args.filter(a=>typeof a==='number').every(Number.isFinite));events.push(k);};}
 });
}
test('closed and open portal draw distinct bounded paths even with no offscreen canvas',()=>{
 const closed=stub(),open=stub(),low=stub();
 draw(closed,{x:450,ground:470});draw(open,{x:450,open:true,t:7});draw(low,{x:450,open:true,town:true,low:true,t:46});
 for(const c of [closed,open,low])assert.equal(c.n.length,0);
 assert.equal(closed.events.includes('bezierCurveTo'),false);
 assert.equal(open.events.filter(x=>x==='bezierCurveTo').length,6);
 assert.equal(low.events.filter(x=>x==='bezierCurveTo').length,3);
});
