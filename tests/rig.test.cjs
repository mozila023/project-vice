const assert=require('node:assert/strict');
const test=require('node:test');
const rig=require('../rig.js');
const states=['idle','run','air','dodge','hurt','break','land','windup','strike','cast','greet','work'];

test('all three classes, three townsfolk and five monster types use named rigs',()=>{
 const keys=['sword','shaman','archer','npc_s','npc_m','npc_r','ghost','skel','bird','yak','golem'];
 assert.deepEqual([...rig.ids].sort(),keys.sort());
 for(const k of keys){const m=rig.measure(k);assert(m.image&&m.width>0&&m.height>0);}
});

test('moves render finite joints at legal states, including negative starting combo index',()=>{
 for(const id of rig.ids)for(const state of states)for(const step of [-5,-1,0,1,2,7])for(const progress of [0,.13,.5,1]){
  const pos=rig.sample(id,{state,t:1.4,seed:.44,step,progress,speed:340});
  assert(Object.values(pos).flat().every(Number.isFinite),[id,state,step,progress].join(':'));
 }
});

test('distinct attack stages and character weapons get distinct silhouettes',()=>{
 const sample=(id,state,step,progress)=>rig.sample(id,{state,t:1.4,seed:.44,step,progress,speed:340});
 assert.notDeepEqual(sample('sword','strike',0,.4),sample('sword','strike',2,.4));
 assert.notDeepEqual(sample('shaman','cast',0,.4),sample('archer','cast',0,.4));
 assert.notDeepEqual(sample('bird','idle',0,.4),sample('bird','strike',0,.4));
});

test('running alternates a planted stance with shoe recovery',()=>{
 const a=rig.footfall(.12,15,8),b=rig.footfall(.33,15,8),c=rig.footfall(.80,15,8);
 assert.equal(a[2],0);assert.equal(b[2],0);assert(a[1]>b[1]);
 assert(c[2]<-6);
 assert.deepEqual(rig.footfall(0,15,8),rig.footfall(1,15,8));
});
test('two-link solver keeps both limb lengths and floor contact',()=>{
 const hip=[2,-30],knee=[-3,-15],sole=[0,0];const close=(a,b)=>assert(Math.abs(a-b)<.001);
 const s=rig.solveLeg(hip,knee,sole,[30,0]);close(s.sole[1],0);
 close(Math.hypot(s.knee[0]-hip[0],s.knee[1]-hip[1]),Math.hypot(knee[0]-hip[0],knee[1]-hip[1]));
 close(Math.hypot(s.knee[0]-s.sole[0],s.knee[1]-s.sole[1]),Math.hypot(knee[0]-sole[0],knee[1]-sole[1]));
 assert(s.sole[0]<30);
});
test('different character attack poses read as different combat actions',()=>{
 const pose=(id,state,step,progress)=>rig.sample(id,{state,t:1.4,seed:.44,step,progress,speed:340});
 const a=pose('sword','strike',0,.39),b=pose('sword','strike',1,.39),prep=pose('sword','strike',0,.23);
 assert(a.leadArm[0]>1&&b.leadArm[0]<-1);
 assert(prep.leadArm[0]<-.85&&prep.chest[1]<0&&a.chest[1]>0);
 assert.equal(pose('yak','windup',0,1).leadArm[0],pose('yak','strike',0,0).leadArm[0]);
});
