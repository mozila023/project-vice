const test=require('node:test');
const assert=require('node:assert/strict');
const cast=require('../cast3d.js');
const states=['idle','run','air','dodge','hurt','break','land','windup','strike','cast','greet','work'];
function model(id,pose){
 const records=[];
 const make=kind=>(...args)=>records.push([kind,args]);
 const result=cast.build(id,pose,{ellipsoid:make('ellipsoid'),limb:make('limb'),tip:make('tip'),box:make('box')});
 return {result,records};
}
test('all 11 original casts have unique geometry and no authored texture dependency',()=>{
 assert.deepEqual(cast.ids,['sword','shaman','archer','npc_s','npc_m','npc_r','ghost','skel','bird','yak','golem']);
 const sigs=new Set(cast.ids.map(id=>{
  const {result,records}=model(id,{t:1.12,state:'idle'});
  assert(result);assert(records.length>=29&&records.length<=110,id);
  return JSON.stringify(records);
 }));
 assert.equal(sigs.size,11);
 assert.equal(model('not-a-character',{}).result,false);
});
test('all state samples produce finite bounded geometry and valid hexadecimal palettes',()=>{
 for(const id of cast.ids)for(const state of states)for(const step of [-3,0,1,3])for(const progress of [0,.03,.23,.4,.67,1]){
  const sample=model(id,{state,step,progress,t:1.2,seed:.37,speed:245});
  for(const [primitive,parts] of sample.records)for(const x of parts.flat(Infinity)){
   if(typeof x==='number')assert(Number.isFinite(x)&&Math.abs(x)<5,[id,state,step,progress,primitive,x].join(':'));
   else assert.match(x,/^#[0-9a-f]{6}$/i);
  }
 }
});
test('paired leg targets alternate ground plants and recovery lift',()=>{
 const r=gait=>cast.motion('sword',{state:'run',speed:320,gait});
 const a=r(.35),b=r(.85);
 assert.equal(a.f[1],.046);assert(a.g[1]>.11);
 assert.equal(b.g[1],.046);assert(b.f[1]>.11);
});
test('class-specific contacts and weight shift differ without changing geometry APIs',()=>{
 const p={state:'strike',progress:.4,step:0,t:1};
 const sword=cast.motion('sword',p),shaman=cast.motion('shaman',p),archer=cast.motion('archer',p);
 const wind=cast.motion('sword',{...p,state:'windup',progress:.96});
 assert(wind.hipX<0&&sword.hipX>0);
 assert.notDeepEqual(sword.a,shaman.a);assert.notDeepEqual(shaman.a,archer.a);
});
