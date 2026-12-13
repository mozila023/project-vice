// Real game closure, no production debug API. Canvas, image and timers are mocked.
const {readFileSync}=require('node:fs');
const {createContext,runInContext}=require('node:vm');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const code=readFileSync(require.resolve('../game.js'),'utf8');
function game(){
  const style={setProperty(){}},el={style,width:0,height:0,addEventListener(){},querySelectorAll(){return []},appendChild(){},classList:{remove(){},add(){},toggle(){},contains(){return false;}},getContext(){return {};}};
  const ctx=createContext({MahaViewport:require('../viewport.js'),matchMedia:()=>({matches:false}),getComputedStyle:()=>({getPropertyValue:()=>''}),document:{body:el,addEventListener(){},getElementById:()=>el,createElement:()=>el,querySelectorAll:()=>[]},window:{},location:{search:""},navigator:{},performance:{now:()=>0},
    innerWidth:960,innerHeight:540,addEventListener(){},setTimeout(){},Image:class{},localStorage:{getItem(){return null;},setItem(){}},
  });
  const run=s=>runInContext(s,ctx);
  run(code.replace(/\}\)\(\);\s*$/, 'globalThis.check=(s)=>eval(s);})();'));
  return s=>runInContext('check('+JSON.stringify(s)+')',ctx);
}
test('ground input accepts a jump pressed just before touchdown and short attack taps',()=>{
  const g=game();
  g(`startStage();enemies=[];P.y=GY-3;P.vy=160;P.ground=false;press('jump')`);
  assert.equal(g('TS.jump'),0);
  assert(g('P.jumpBuffer')>0);
  g('updatePlayer(.016);updatePlayer(.016);updatePlayer(.016)');
  assert.equal(g('TS.jump'),1);
  assert(g('P.y<GY'));
  g(`resetCombatInput();P.y=GY;P.vy=0;press('atk');keys.atk=false;updatePlayer(.016)`);
  assert.equal(g('P.atkStep'),0);
  assert.equal(g('P.attackBuffer'),0);
});
test('ground enemies lock their telegraphed direction and cannot all start strikes together',()=>{
  const g=game();
  g(`startStage();mode='normal';P.x=300;
    enemies=Array.from({length:8},(_,i)=>Object.assign(makeEnemy(260-i,'skel',false),{acd:0}));
    updateEnemies(.016)`);
  assert.equal(g('enemies.filter(e=>e.wind>0).length'),2);
  assert(g('enemies.filter(e=>e.wind>0).every(e=>e.wface===1)'));
  g(`P.inv=0;P.x=230;globalThis.hp=P.hp;enemyStrike(enemies[0],1)`);
  assert.equal(g('P.hp'),g('globalThis.hp'),'enemy should not retarget behind it');
  g('P.x=290;enemyStrike(enemies[0],1)');
  assert(g('P.hp')<g('globalThis.hp'),'enemy can hit the advertised side');
});
test('one perfect dodge reward per dodge, including two strikes in the same update',()=>{
  const g=game();
  g(`startStage();P.x=300; dodge();const e=makeEnemy(280,'skel',false);enemyStrike(e,1);enemyStrike(e,1)`);
  assert.equal(g('TS.ee'),1);assert.equal(g('P.core'),35);
});
test('fast projectiles sweep between frames and hit the nearer target first',()=>{
  const g=game();
  g(`startStage();enemies=[makeEnemy(250,'skel',false),makeEnemy(200,'skel',false)];
    bullet({x:140,y:420,vx:4000,vy:0,dmg:4,r:4,life:1});updateBullet(projs[0],.04)`);
  assert(g('enemies[0].hp===enemies[0].max'));
  assert(g('enemies[1].hp<enemies[1].max'));
  assert.equal(g('projs[0].life'),0);
  assert(g('projs[0].x>160&&projs[0].x<200'));
  assert.equal(g('projectileContact(0,2,7,2,3,0,1,1)'),null);
});
test('exit requires the stage guardian; spawn stops at quota and scales within a cap',()=>{
  const g=game();
  g(`stage=2;startStage();kills=quota;globalThis.count=enemies.length;spawn(10);`);
  assert.equal(g('stageExitReady()'),false);
  assert.equal(g('enemies.length'),g('globalThis.count'));
  g('guardian.dead=true;');assert.equal(g('stageExitReady()'),true);
  g('P.x=portalX;updatePlayer(.016);');assert.equal(g('scene'),'town');assert.equal(g('stage'),3);
  g('stage=100;startStage();for(let j=0;j<100;j++)spawn(9)');
  assert(g('enemies.length<=58'));
  assert(Number.isFinite(g('hpScale()')));
  assert.equal(g('quota'),52);
});

test('player silhouettes exceed all monster heights without extending strike width',()=>{
 const g=game(),h=JSON.parse(g('JSON.stringify(ACTOR_HEIGHT)'));
 assert(Math.max(...['ghost','bird','skel','yak','golem'].map(id=>h[id]))<Math.min(h.sword,h.shaman,h.archer));
 for(const id of ['ghost','bird','skel','yak','golem']){
  const [w,strikeW,height]=JSON.parse(g(`JSON.stringify([ET.${id}.w,ET.${id}.strikeW,ET.${id}.h])`));
  assert(w>strikeW && height<h[id] && height>h[id]*.64,id);
 }
 assert(h.golem>h.yak&&h.yak>h.skel);
});
test('basic attack hits once at the release frame, and dodge cancels a pending hit',()=>{
 const g=game();
 g(`startStage();enemies=[];P.x=200;let e=makeEnemy(261,'golem',false);e.born=1;enemies.push(e);P.atkStep=-1;press('atk');updatePlayer(.01)`);
 assert(g('P.basic')&&g('enemies[0].hp===enemies[0].max'),'wind-up cannot damage');
 g('updatePlayer(.024);updatePlayer(.026)');
 assert(g('P.basic')&&g('enemies[0].hp===enemies[0].max'));
 g('updatePlayer(.012)');
 assert(g('!P.basic&&enemies[0].hp<enemies[0].max'));
 const hp=g('enemies[0].hp');
 g('updatePlayer(.01);updatePlayer(.01)');
 assert.equal(g('enemies[0].hp'),hp,'no second emission');
 g("resetCombatInput();press('atk');updatePlayer(.01);dodge();updatePlayer(.09)");
 assert(!g('P.basic'));assert.equal(g('enemies[0].hp'),hp,'cancelled hit cannot damage');
});
test('archer and shaman launch one projectile after anticipation',()=>{
 for (const kind of ['archer','shaman']){
  const g=game();
  g(`loadClass('${kind}');startStage();enemies=[];press('atk');updatePlayer(.01)`);
  assert(g('P.basic')&&g('projs.length')===0);
  g('updatePlayer(.035);updatePlayer(.04)');
  assert.equal(g('projs.length'),1,kind);
  assert.equal(g('P.basic'),null);
 }
});
test('walking into the new gate respects boss lock and advances from a cleared stage',()=>{
 const g=game();
 g('stage=2;startStage();P.x=portalX;kills=quota;updatePlayer(.016)');
 assert.equal(g("stage"),2);assert.equal(g("scene"),'stage');
 g('guardian.dead=true;updatePlayer(.016)');
 assert.equal(g("stage"),3);assert.equal(g("scene"),'town');
});
