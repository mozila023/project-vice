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
