const assert=require('node:assert/strict');
const test=require('node:test');
const rig=require('../rig.js');
const states=['idle','run','air','dodge','hurt','break','windup','strike','cast','greet','work'];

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
