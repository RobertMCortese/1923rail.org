// Take photo: the picture on the screen, without the menus, the buttons and the green ? markers, goes to the clipboard as a PNG.
'use strict';
class Photo{
  constructor(st){this.st=st;const b=this.b=document.getElementById('shot'),f=this.f=document.createElement('div');b.disabled=false;b.onclick=()=>this.take();
    f.style.cssText='position:fixed;inset:0;z-index:9;background:#fff;opacity:0;pointer-events:none';f.setAttribute('aria-hidden','true');document.body.append(f);
    addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='y'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))return;this.take()})}
  // one more picture of the same moment. The engine throws its picture away once it is on the screen, so it is copied before this function ends
  snap(){const st=this.st,E=st.engine,cv=E.getRenderingCanvas(),W=Math.max(1,cv.clientWidth),H=Math.max(1,cv.clientHeight),was=E.getHardwareScalingLevel(),draw=()=>{st.you?.S?st.you.show(0):st.scene.render()},M=(st.marks.M||[]).filter(m=>m.isEnabled());
    // a ride turned down for speed is still photographed as sharp as the screen, within what the memory of a phone allows
    const big=Math.min(devicePixelRatio||1,Math.sqrt((MEM.lite?2.2e6:9e6)/W/H),E.getCaps().maxTextureSize/Math.max(W,H)),up=1/big<was*.98,o=document.createElement('canvas');
    try{for(const m of M)m.setEnabled(false);if(up)E.setHardwareScalingLevel(1/big);draw();o.width=cv.width;o.height=cv.height;o.getContext('2d',{alpha:false}).drawImage(cv,0,0);st.album?.paint(o)}
    finally{for(const m of M)m.setEnabled(true);if(up)E.setHardwareScalingLevel(was);draw()}
    return new Promise((y,n)=>o.toBlob(b=>{o.width=o.height=0;b?y(b):n(Error('no picture'))},'image/png'))}
  async take(){const st=this.st;if(!st.run||st.busy||st.away||st.vr?.on||this.on)return;this.on=true;
    try{const pic=this.snap();pic.catch(()=>{});st.album?.offer(pic);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)this.f.animate?.([{opacity:.75},{opacity:0}],{duration:350,easing:'ease-out'});
      // Safari only allows this straight from the press, so the clipboard gets the promise of the picture, not the finished one
      try{await navigator.clipboard.write([new ClipboardItem({'image/png':pic})]);this.say('Photo copied. Paste it wherever you like.')}
      catch(e){const b=await pic;if(window.top!==window)return this.say('Photos can’t be copied on this page. They can at 1923rail.org.');
        const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=`1923-rail-${SKY.date().toISOString().slice(0,10)}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);this.say('This browser wouldn’t copy the photo, so it was saved as a file.')}
    }catch(e){console.error(e);this.say('The photo didn’t work. Please try again.')}finally{this.on=false}}
  say(t){this.st.small.tip(t)}
}
