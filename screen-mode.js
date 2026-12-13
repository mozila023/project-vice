/* Native fullscreen when available; an expanded in-page layout on older iOS browsers. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MahaScreen=api;})(globalThis,()=>{
 function connect(doc,button,changed=()=>{}){
  const html=doc.documentElement, body=doc.body;
  let fallback=false,busy=false;
  const native=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement);
  const refresh=()=>{
   const on=native()||fallback;
   button.setAttribute('aria-pressed',String(on));
   button.setAttribute('data-screen-mode',native()?'native':fallback?'expanded':'normal');
   button.setAttribute('aria-label',on?'ออกจากเต็มจอ':'เต็มจอ');
   button.textContent=on?'⤡':'⛶';
   button.title=on?'ออกจากเต็มจอ':'เต็มจอ';
   body.classList.toggle('immersive',on);
   changed();
  };
  async function toggle(){
   if(busy)return;busy=true;
   try{
    if(native()){
     const done=doc.exitFullscreen||doc.webkitExitFullscreen;
     if(done)await done.call(doc);
    }else if(fallback){fallback=false;}
    else{
     const request=html.requestFullscreen||html.webkitRequestFullscreen;
     if(!request)fallback=true;
     else try{await request.call(html);}catch{fallback=true;}
    }
   }finally{busy=false;refresh();}
  }
  if(!button)return;
  button.addEventListener('click',toggle);
  doc.addEventListener('fullscreenchange',refresh);
  doc.addEventListener('webkitfullscreenchange',refresh);
  doc.addEventListener('keydown',e=>{if(e.code==='Escape'&&fallback){fallback=false;refresh();}});
  refresh();
  return {toggle,refresh,mode:()=>native()?'native':fallback?'expanded':'normal'};
 }
 return {connect};
});
