/* Geometry for the stage, safe areas and touch targets. Coordinates are CSS pixels. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MahaViewport=api;})(globalThis,()=>{
  const W=960,H=540,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function layout({vw,vh,touch=false,inset={},pixels=1,quality='auto',autoLow=false}){
    const l=inset.left||0,r=inset.right||0,t=inset.top||0,b=inset.bottom||0;
    const width=Math.max(1,vw-l-r),height=Math.max(1,vh-t-b);
    const portrait=touch&&height>width*1.04;
    const u=portrait?clamp(width*.131,44,65):clamp(Math.min(width*.091,height*.155),40,76);
    const reserve=portrait?Math.min(height*.44,u*2.8+22):0;
    const scale=Math.min(width/W,(height-reserve)/H),w=Math.floor(W*scale),h=Math.floor(H*scale);
    const x=l+(width-w)/2,y=t+(height-reserve-h)/2;
    const scalePx=quality==='high'?1.85:quality==='low'||autoLow?.8:1.45;
    const dpr=clamp(Math.min(scalePx,w/W*clamp(pixels,1,3)),.5,scalePx);
    const btn={};
    function put(k,cx,cy,s=u){
      s=Math.round(s);btn[k]={size:s,x:Math.round(clamp(cx-s/2,l+5,l+width-s-5)),y:Math.round(clamp(cy-s/2,t+5,t+height-s-5))};
    }
    if(touch){
      const footer=t+height-Math.max(8,u*.17);
      const edge=Math.max(10,u*.26);
      if(portrait){
        const radius=Math.min(u*1.13,width*.147);
        const fy=footer-u*.51, fx=l+width-edge-u*.56;
        put('left',l+edge+u*.50,fy);put('right',l+edge+u*1.67,fy);
        put('atk',fx,fy,u*1.12);
        put('jump',fx-radius,fy,u*.88);put('dodge',fx-radius,fy-radius,u*.88);
        put('core',fx,fy-radius,u*.88);put('skill',fx-radius*2,fy-radius,u*.88);
        put('edit',l+edge+u*.5,fy-radius,u*.85);
      }else{
        const lx=l+edge+u*.52,ly=footer-u*.52,ax=l+width-edge-u*.64,ay=footer-u*.64;
        put('left',lx,ly,u);put('right',lx+u*1.22,ly,u);
        put('atk',ax,ay,u*1.26);
        put('jump',ax-u*1.33,ay,u*.88);put('dodge',ax-u*1.11,ay-u*.96,u*.88);
        put('core',ax,ay-u*1.24,u*.88);put('skill',ax,ay-u*2.32,u*.86);
        put('edit',l+width-edge-u*.47,t+u*.53,u*.79);
      }
    }
    return {w,h,x,y,portrait,dpr,btn};
  }
  return {layout};
});
