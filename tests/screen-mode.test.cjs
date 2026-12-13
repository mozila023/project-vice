const {test}=require('node:test'),assert=require('node:assert/strict'),{connect}=require('../screen-mode');
function fixture(can){
 const keys={},listeners={},classes=new Set(),attrs={};
 const doc={documentElement:{},body:{classList:{toggle(k,b){b?classes.add(k):classes.delete(k)}}},addEventListener(k,f){listeners[k]=f}};
 const button={addEventListener(k,f){keys[k]=f},setAttribute(k,v){attrs[k]=v}};
 if(can){doc.documentElement.requestFullscreen=async()=>{doc.fullscreenElement=doc.documentElement;};doc.exitFullscreen=async()=>{doc.fullscreenElement=null;};}
 return {doc,button,keys,listeners,attrs,classes};
}
test('native fullscreen enters, exits and announces control state',async()=>{
 const {doc,button,keys,attrs}=fixture(true),driver=connect(doc,button);
 await keys.click();assert.equal(driver.mode(),'native');assert.equal(attrs['aria-label'],'ออกจากเต็มจอ');
 await keys.click();assert.equal(driver.mode(),'normal');assert.equal(attrs['aria-pressed'],'false');
});
test('unsupported and denied fullscreen remain usable and Escape exits expanded mode',async()=>{
 for(const denied of [false,true]){
  const {doc,button,keys,listeners,attrs,classes}=fixture(false);
  if(denied)doc.documentElement.requestFullscreen=async()=>{throw new Error('blocked');};
  const driver=connect(doc,button);
  await keys.click();assert.equal(driver.mode(),'expanded');assert(classes.has('immersive'));
  listeners.keydown({code:'Escape'});assert.equal(driver.mode(),'normal');assert.equal(attrs['aria-pressed'],'false');
 }
});
