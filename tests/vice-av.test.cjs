const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');

function gameHarness(low=false){
 const game=fs.readFileSync(path.join(__dirname,'../game.js'),'utf8');
 const draws=[],paths=[],handlers={},queue=[],elements=new Map();
 const on=(k,fn)=>{const prior=handlers[k];handlers[k]=prior?()=>{prior();fn();}:fn;};
 const op=name=>(...args)=>{draws.push(name);paths.push([name,...args]);};
 const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:t=>({width:t.length*6})},{get(target,key){if(!(key in target))target[key]=op(key);return target[key];}});
 function get(id){if(!elements.has(id)){const cn={setProperty(){},removeProperty(){}};elements.set(id,{dataset:{},style:cn,classList:{contains(){return false},add(){},toggle(){},remove(){}},append(){},appendChild(){},querySelectorAll(){return []},getContext(){return ctx},addEventListener(){}});}return elements.get(id);}
 function param(){return {value:0,setTargetAtTime(value){this.value=value;},setValueAtTime(value){this.value=value;},exponentialRampToValueAtTime(){}}}
 function audioNode(){
  return {gain:param(),frequency:param(),Q:param(),playbackRate:param(),detune:param(),pan:param(),connect(n){return n},disconnect(){},start(){},stop(){this.stopped=true}};
 }
 class AudioContext{
  state='running';sampleRate=8000;currentTime=2;destination=audioNode();
  createBuffer(c,n){const a=Array.from({length:c},()=>new Float32Array(n));return {getChannelData:i=>a[i]}}
  createGain(){return audioNode()} createDynamicsCompressor(){
   return Object.assign(audioNode(),{threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()});
  }
  createConvolver(){return audioNode()} createStereoPanner(){return audioNode()} createBiquadFilter(){return audioNode()} createOscillator(){return audioNode()} createBufferSource(){return audioNode()}
 }
 const doc={hidden:false,getElementById:get,createElement:()=>get(Symbol()),querySelectorAll:()=>[],addEventListener:on};
 doc.body=get("body");
 const globals={MahaViewport:require("../viewport.js"),getComputedStyle:()=>({getPropertyValue:()=>""}),console,document:doc,navigator:{maxTouchPoints:0},localStorage:{getItem(){return null},setItem(){}},innerWidth:960,innerHeight:540,devicePixelRatio:1,performance:{now:()=>0},location:{search:'',protocol:'file:'},Date,Image:class {},AudioContext,matchMedia:()=>({matches:low,addEventListener(){}}),setTimeout:(fn,t)=>queue.push({fn,t}),setInterval:()=>1,clearInterval(){},requestAnimationFrame(){},addEventListener:on};
 globals.window=globals;
 const seam=`
  globalThis.__av={
    drawFx,updateFx,spellBloom,ring,line,groundCrack,sparks,osc,ac,play,buildSFX,skillCue,musicVol,voiceSlot,
    drawBullet,drawBattleTelegraphs,spr,arc,updateMotes,
    windup(e){scene='stage';state='play';enemies=[e];},
    setScene(value){scene=value;},moteCount(){return motes.length;},
    setMuted(v){muted=v;musicVol()},setProjs(arr){projs=arr},
    count(){return {fx:fxs.length,parts:parts.length,voices:audioVoices.size,gain:MB?.gain.value}},
    snapshot:()=>JSON.stringify({parts,fxs,texts}),
    currentSources:()=>[...audioVoices],
  };
 `;
 vm.runInNewContext(game.replace(/\}\)\(\);\s*$/,seam+'\n})();'),globals);
 assert(globals.__av,'Production game entry did not initialize test seam');
 return {api:globals.__av,draws,paths,doc,handlers,queue,ctx};
}

test('real game script draws thrust lines and cracks without spawning visual state on render',()=>{
 const {api,draws}=gameHarness();
 api.line(20,50,130,50,'#7ff3aa',8,.2);
 api.groundCrack(220);
 for(const s of ['blade','ritual','arrow'])api.spellBloom(80,90,'#aa7000',s);
 const before=api.snapshot();
 api.drawFx();api.drawFx();
 assert.equal(api.snapshot(),before);
 assert(draws.filter(n=>n==='stroke').length>=14);
 assert(draws.includes('strokeRect'));
 assert(draws.includes('ellipse'));
});

test('effects use the reduced-motion budgets and cull offscreen particles',()=>{
 const {api}=gameHarness(true);
 for(let i=0;i<300;i++){api.ring(80,80,5,40,'#fff');api.sparks(80,80,'#fff',18);}
 const c=api.count();assert.equal(c.fx,85);assert.equal(c.parts,170);
 api.updateFx(1);
 api.ring(5000,80,5,40,'#fff');api.sparks(5000,80,'#fff',10);
 assert.equal(api.count().fx,0);assert.equal(api.count().parts,0);
});

test('missing projectile images are skipped while visual asset loading catches up',()=>{
 const {api}=gameHarness();api.setProjs(['wave','naga','chakra','clone'].map(k=>({x:100,y:240,k,life:1,f:0})));
 assert.doesNotThrow(()=>api.drawFx());
});

test('synthetic banks, priority voice limit, master mute, and background cleanup',()=>{
 const {api,doc,handlers}=gameHarness(true);
 api.ac();api.buildSFX();assert(api.play('impact'));
 for(let i=0;i<35;i++)api.osc('sine',220,440,.1,.12,.1,.004,0,3);
 assert.equal(api.count().voices,15);
 const sources=api.currentSources();
 api.skillCue('m_orb');
 assert.equal(api.currentSources().length,sources.length);
 assert(api.currentSources().every(([src],i)=>src===sources[i][0]),'less important cues must not steal priority slots');
 api.setMuted(true);
 assert.equal(api.count().gain,.0001);
 assert.equal(api.play('impact'),false);
 api.setMuted(false);
 assert.equal(api.count().gain,.86);
 doc.hidden=true;handlers.visibilitychange();
 assert.equal(api.count().voices,0);
 assert(sources.every(([src])=>src.stopped));
});

test('boss windup marks the committed strike side and telegraph stays behind town mode',()=>{
 const {api,paths}=gameHarness();
 const e={type:'golem',x:400,w:122,y:470,wind:.12,windMax:.95,wface:-1,heavy:true};
 api.windup(e);api.drawBattleTelegraphs();
 const translate=paths.find(([op])=>op==='translate');
 const ellipse=paths.find(([op])=>op==='ellipse');
 assert(translate&&ellipse);
 assert.equal(translate[1],400-(50+85+14-22)*.5);
 assert.equal(ellipse[3],(50+85+14+22)*.5);
 assert.equal(e.wind,.12);
 paths.length=0;api.setScene('town');api.drawBattleTelegraphs();
 assert(!paths.some(([op])=>op==='ellipse'));
});

test('layered impact shimmer and projectile trails scale down without hiding gameplay cues',()=>{
 const high=gameHarness(),low=gameHarness(true);
 for(const {api,paths} of [high,low]){
  api.spr('fx_shock',300,390,280);
  api.arc(130,230,70,-1.2,1.37,'#ffe7b3');
  api.drawFx();
  api.drawBullet({x:100,y:120,vx:1000,vy:80,sz:95,t:.4,life:1,alpha:1,img:'missing_asset'});
  api.updateMotes(.016);
  assert(paths.some(([op])=>op==='fill'),'visible blade or projectile');
  for(const [op,...args] of paths)for(const x of args.filter(v=>typeof v==='number'))assert(Number.isFinite(x),op);
 }
 assert(JSON.parse(high.api.snapshot()).fxs.some(f=>f.t==='refract'));
 assert(!JSON.parse(low.api.snapshot()).fxs.some(f=>f.t==='refract'));
 assert(high.api.moteCount()>low.api.moteCount());
 assert(high.paths.length>low.paths.length);
});
