// Riding with a headset. The browser's own VR (WebXR) shows the scene once for each eye; everything else of the ride runs on as it does on a screen.
// The rider's eye on the screen (main.js, camera) is where the head is at rest: a point called the rig rides along with the seat, level with the horizon,
// and the real movements of the head come on top. So the train turns, the rider turns with it, and nothing else ever turns the view.
'use strict';
class VR{
  static BIT=0x20000000; // things only a headset sees while the next landscape is being made
  // how much is drawn: a headset asks for two pictures, 72 or more times a second
  static SETS=[['Light',{near:60,far:400,hills:8000,grass:60,life:260,shadow:0,sharp:4,smoke:40,leaf:0,bump:0,rays:0}],['Medium',{near:160,far:1600,hills:20000,grass:120,life:400,shadow:0,sharp:8,smoke:80,leaf:0,bump:1,rays:0}],
    ['Fine',{near:320,far:3200,hills:36000,grass:280,life:600,shadow:1,sharp:16,smoke:140,leaf:0,bump:1,rays:0}],['Finest',{near:500,far:4400,hills:44000,grass:400,life:800,shadow:2,sharp:16,smoke:200,leaf:1,bump:1,rays:1}]];
  static alone=/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent); // a headset that does the drawing itself
  constructor(st,keys,cam,snd,keep){Object.assign(this,{st,keys,cam,snd,keep,sc:st.scene,on:false,turn:0,hands:[],zone:[]});this.$=q=>document.getElementById(q);const x=navigator.xr;
    this.$('vr').onclick=()=>this.enter();this.$('vrgo').onclick=()=>{this.$('go2').click();this.st.setView('seat');this.enter()};if(!x?.isSessionSupported||st.engine.isWebGPU)return;
    const ask=()=>x.isSessionSupported('immersive-vr').catch(()=>false).then(y=>{this.can=y;this.$('vr').hidden=this.$('vrgo').hidden=!y});this.asked=ask();x.addEventListener?.('devicechange',ask)}
  tip(t){const e=this.$('tip'),st=this.st;e.textContent=t;e.classList.remove('off');clearTimeout(st.tt);st.tt=setTimeout(()=>e.classList.add('off'),7000)}
  // ---- going in and coming out
  async enter(){if(this.on)return this.leave();if(this.going||!this.can||!this.st.run)return;this.going=1;this.log={from:performance.now(),n:0};const B=BABYLON,sc=this.sc,st=this.st;
    try{if(!this.xr){const X=this.xr=await B.WebXRExperienceHelper.CreateAsync(sc),c=X.camera;c.compensateOnFirstFrame=false;c.setTransformationFromNonVRCamera=()=>{};c.minZ=.1;c.maxZ=this.cam.maxZ;this.make(c);this.input=new B.WebXRInput(X.sessionManager,c,{doNotLoadControllerMeshes:true,disableOnlineControllerRepository:true});X.sessionManager.onXRSessionEnded.add(()=>this.ended())}
      const X=this.xr,c=X.camera;c.position.set(0,0,0);c.rotationQuaternion.set(0,0,0,1);const target=X.sessionManager.getWebXRRenderTarget({canvasOptions:{antialias:true,depth:true,stencil:false,alpha:false,framebufferScaleFactor:VR.alone?.8:1}});
      this.fov=this.cam.fov;this.need=1;this.last=null;this.turn=0;this.black=1;await X.enterXRAsync('immersive-vr','local-floor',target);
      // from here on every picture is the headset's: some headsets call the page hidden now, or never answer when asked for a frame rate, and the ride must run on
      const s=this.session=X.sessionManager.session;this.on=true;if(st.away)st.wake();this.snd.hush(false);
      s.addEventListener('selectstart',e=>this.press(e.inputSource,1));s.addEventListener('selectend',e=>this.press(e.inputSource,0));s.addEventListener('squeezestart',e=>this.squeeze(e.inputSource));
      X.sessionManager.baseReferenceSpace.addEventListener?.('reset',()=>this.need=1);
      if(VR.alone){try{s.renderState.baseLayer.fixedFoveation=1}catch(e){}try{if(s.supportedFrameRates?.includes(72))s.updateTargetFrameRate(72)?.catch?.(()=>{})}catch(e){}}
      document.body.classList.add('vr');this.$('vr').setAttribute('aria-pressed',true);this.$('vr').textContent='Leave VR';this.eyes(true);this.level(VR.alone?0:st.graphics().near>=500?2:1);
      this.pace={n:0,t:0,from:performance.now()+5000};if(st.view==='bird')st.setView('seat');else this.view(st.view);this.open(true);this.watch()}
    catch(e){console.warn('VR',e);this.log.bad='start: '+(e?.message||e);if(this.xr?.sessionManager.inXRSession)await this.leave();this.told('The headset did not start. Check that it is on and connected, then try again.')}finally{this.going=0}}
  leave(){return this.xr?.exitXRAsync().catch(()=>{})}
  ended(){const st=this.st;if(!this.on)return;this.on=false;clearInterval(this.dog);{const l=this.log,t=l.t=(performance.now()-l.from)/1000;setTimeout(()=>{if(l.bad)this.told({memory:'The headset ran out of graphics memory. Reload the page to carry on.',stuck:'The headset stopped asking for pictures.'}[l.bad]||'Something went wrong in VR.');else if(t<60)this.told('Did the picture stay black, or was something else wrong?')},300)}document.body.classList.remove('vr');this.$('vr').setAttribute('aria-pressed',false);this.$('vr').textContent='Ride in VR';this.eyes(false);this.book?.hold?.(null);for(const h of this.hands)h.root.setEnabled(false);
    this.zone=[];for(const m of this.mine)m.setEnabled(false);this.keys.jx=this.keys.jy=0;this.cam.fov=this.fov;this.sc.activeCamera=this.cam;this.dark(false);st.vrDials(null);st.setView(st.view);if(document.hidden)st.doze()}
  // ---- when it goes wrong: never a black picture without a word. The line at the end is what a rider can send us
  watch(){clearInterval(this.dog);let n=-1,same=0;this.dog=setInterval(()=>{if(!this.on)return;const v=this.session.visibilityState;if(v==='hidden'){same=0;return}same=this.log.n===n?same+1:0;n=this.log.n;if(same>=5){this.log.bad='stuck';this.leave()}},3000)}
  lost(){if(!this.on&&!this.going)return false;this.log.bad='memory';this.leave();return true}
  report(){const l=this.log,e=this.st.engine,g=e.getGlInfo?.()||{},b=this.session?.renderState?.baseLayer,t=l.t||(performance.now()-l.from)/1000;return['VR1',/Quest \w+|Pico \w+/.exec(navigator.userAgent)?.[0]||navigator.platform,/OculusBrowser\/[\d.]+|Chrome\/\d+/.exec(navigator.userAgent)?.[0],t.toFixed(0)+' s',l.n+' pictures',(this.lv!=null?VR.SETS[this.lv][0]:'-'),b?b.framebufferWidth+'x'+b.framebufferHeight:'-','hidden '+(l.hid||0),'track '+(l.track??'-'),g.renderer||'',l.bad||'no error'].join(', ')}
  told(t){let b=document.getElementById('vrsay');if(!b){b=document.createElement('div');b.id='vrsay';b.setAttribute('role','dialog');b.style.cssText='position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,92vw);background:#17332af7;border:1.5px solid var(--line);border-radius:8px;padding:18px 20px';document.body.append(b)}b.textContent='';
    const el=(n,x)=>{const e=document.createElement(n);if(x)e.textContent=x;b.append(e);return e};el('p',t);el('p','If you tell us about it, please send this line too:');const i=el('textarea');i.readOnly=true;i.rows=4;i.value=this.report();i.setAttribute('aria-label','VR report');i.style.cssText='width:100%;font:500 14px/1.35 ui-monospace,Consolas,monospace;color:var(--ink);background:#0f251e;border:1.5px solid var(--line);border-radius:6px;padding:8px;margin-bottom:12px';
    const c=el('button','Copy');c.onclick=()=>{i.select();try{document.execCommand('copy');c.textContent='Copied'}catch(e){}navigator.clipboard?.writeText(i.value).then(()=>c.textContent='Copied',()=>{})};const x=el('button','Close');x.style.marginLeft='8px';x.onclick=()=>{b.hidden=true};b.hidden=false}
  get book(){return this.st.book}
  // the pieces that belong to the headset: the rig, a black veil, the board, two hands
  make(c){const B=BABYLON,sc=this.sc,T=n=>new B.TransformNode(n,sc);this.rig=T('vr-rig');this.rig.rotationQuaternion=null;this.zero=T('vr-zero');this.zero.parent=this.rig;this.zero.rotationQuaternion=new B.Quaternion();c.parent=this.zero;this.mine=[];
    const plain=(n,r,g,b)=>{const m=new B.StandardMaterial(n,sc);m.disableLighting=true;m.emissiveColor=new B.Color3(r,g,b);m.fogEnabled=false;m.diffuseColor=m.specularColor=B.Color3.Black();return m},own=(m,grp)=>{m.isPickable=false;m.renderingGroupId=grp;m.layerMask=0x0FFFFFFF|VR.BIT;m.alwaysSelectAsActiveMesh=true;this.mine.push(m);m.setEnabled(false);return m};
    const v=this.veil=own(B.MeshBuilder.CreateSphere('vr-veil',{diameter:.6,segments:6,sideOrientation:B.Mesh.BACKSIDE},sc),2);v.parent=c;v.material=plain('vr-veil',0,0,0);v.material.alpha=.99;v.material.disableDepthWrite=true;v.alphaIndex=1;
    const t=this.paper=new B.DynamicTexture('vr-board',{width:1024,height:1024},sc,true);t.anisotropicFilteringLevel=8;const b=this.board=own(B.MeshBuilder.CreatePlane('vr-board',{size:.62},sc),3);b.parent=this.rig;b.material=plain('vr-board',0,0,0);b.material.diffuseTexture=null;b.material.emissiveTexture=t;b.material.backFaceCulling=false;b.rotationQuaternion=null;
    const wood=plain('vr-hand',.33,.2,.1);wood.disableLighting=false;wood.diffuseColor=new B.Color3(.55,.34,.18);wood.emissiveColor=new B.Color3(.05,.03,.02);const ray=plain('vr-ray',.95,.78,.35);ray.alpha=.7;
    for(const side of['left','right']){const h={side,root:T('vr-'+side),aim:T('vr-aim-'+side),was:{}};h.root.rotationQuaternion=new B.Quaternion();h.aim.rotationQuaternion=new B.Quaternion();
      const g=B.MeshBuilder.CreateCapsule('vr-grip',{radius:.017,height:.12,tessellation:12,capSubdivisions:4},sc);g.material=wood;g.parent=h.root;g.rotation.x=Math.PI/2;g.isPickable=false;g.alwaysSelectAsActiveMesh=true;h.grip=g;
      const r=B.MeshBuilder.CreateCylinder('vr-ray',{height:1,diameterTop:.0015,diameterBottom:.004,tessellation:6},sc);r.bakeTransformIntoVertices(B.Matrix.RotationX(Math.PI/2).multiply(B.Matrix.Translation(0,0,.5)));r.material=ray;own(r,3).parent=h.aim;h.ray=r;
      const d=own(B.MeshBuilder.CreateSphere('vr-dot',{diameter:.012,segments:8},sc),3);d.material=ray;h.dot=d;h.root.setEnabled(false);this.hands.push(h)}
    this.lap=T('vr-lap');this.lap.parent=this.rig;this.lap.position.set(0,-.32,.42);this.lap.rotation.x=.75;
    // nothing here belongs to a landscape: it stays when the old one is cleared away
    this.keep([...this.mine,...this.hands.map(h=>h.grip)],[this.rig,this.zero,this.lap,...this.hands.flatMap(h=>[h.root,h.aim])],[...new Set([...this.mine,...this.hands.map(h=>h.grip)].map(m=>m.material))])}
  // ---- each picture
  // called when the rider changes places, by main.js; on foot the way one faces becomes the way to the train
  view(v){this.moved=1;this.flash=1;this.fresh=v}
  yawOf(q){const f=new BABYLON.Vector3(0,0,1).applyRotationQuaternionInPlace(q);if(Math.abs(f.y)>.95){const u=new BABYLON.Vector3(0,f.y>0?-1:1,0).applyRotationQuaternionInPlace(q);return[Math.atan2(u.x,u.z),Math.asin(clamp(f.y,-1,1))]}return[Math.atan2(f.x,f.z),Math.asin(clamp(f.y,-1,1))]}
  // where the head is now becomes the middle: straight ahead, eyes at the height of the seat
  center(){const c=this.xr.camera,y=this.yawOf(c.rotationQuaternion)[0],q=BABYLON.Quaternion.RotationAxis(BABYLON.Axis.Y,-y);this.zero.rotationQuaternion.copyFrom(q);this.zero.position.copyFrom(c.position.scale(-1).applyRotationQuaternionInPlace(q));this.need=0}
  head(){const q=this.zero.rotationQuaternion.multiply(this.xr.camera.rotationQuaternion);return this.yawOf(q)}
  frame(dt){const l=this.log;l.n++;if(document.hidden)l.hid=(l.hid||0)+1;l.track=this.xr.camera.trackingState;try{this.frame1(dt);l.row=0}catch(e){if(!l.bad)console.error(e);l.bad??='picture '+l.n+': '+(e?.message||e);this.sc.activeCamera=this.xr.camera;l.row=(l.row||0)+1;if(l.row===60)this.leave()}}
  frame1(dt){const st=this.st,cam=this.cam,sc=this.sc,xc=this.xr.camera;if(this.need&&xc.trackingState)this.center();
    if(st.cut){this.black=1;st.cut.skip?.();for(let i=0;st.cut&&i<60;i++)if(st.cut.step(.2).end)st.cut=null} // no moving pictures with somebody's head in them
    const[hy,hp]=this.need?[0,0]:this.head();if(this.moved){this.moved=0;this.turn=this.fresh==='foot'?st.yaw-hy:0}
    this.sticks(dt);st.yaw=this.turn+hy;st.pitch=clamp(hp,-1.1,1.1);const w=st.yaw;cam.fov=1.5;sc.activeCamera=cam;st.frame(dt);sc.activeCamera=xc;if(st.busy)return this.wait(dt);
    if(this.moved){this.moved=0;this.turn=this.fresh==='foot'?st.yaw-hy:0}else this.turn+=st.yaw-w;
    const g=v=>Math.round(v*1024)/1024;this.rig.position.set(g(cam.position.x),g(cam.position.y),g(cam.position.z));this.rig.rotation.set(0,cam.rotation.y-st.yaw+this.turn,0);this.dark(false);if(this.flash){this.flash=0;this.black=1}this.after(dt);this.speed(dt)}
  // the next landscape is being laid: a dark, quiet room with one line of text, never a frozen picture of the world
  wait(dt=.016){this.log.n++;this.dark(true);this.black=1;this.veil.setEnabled(false);if(!this.shown||this.page!=='wait'){this.back=this.shown?this.page:null;this.show('wait')}this.track();for(const h of this.hands){h.ray.setEnabled(false);h.dot.setEnabled(false)}}
  dark(on){if(this.isDark===on)return;this.isDark=on;const c=this.xr.camera,sc=this.sc;c.layerMask=on?VR.BIT:0x0FFFFFFF;if(on){this.sky=sc.clearColor.clone();sc.clearColor.set(.03,.05,.045,1);this.all=sc.getActiveMeshCandidates;sc.getActiveMeshCandidates=()=>({data:this.mine,length:this.mine.length});this.smoke=sc.particlesEnabled;sc.particlesEnabled=false}
    else{if(this.sky)sc.clearColor.copyFrom(this.sky);if(this.all)sc.getActiveMeshCandidates=this.all;this.all=null;sc.particlesEnabled=this.smoke??true;if(this.page==='wait'){if(this.back)this.show(this.back);else this.open(false)}this.need=0}}
  after(dt){const f=this.$('fade'),to=!f.hidden&&f.classList.contains('on')?1:0;this.black=to>this.black?Math.min(1,this.black+dt*5):this.black>to?Math.max(to,this.black-Math.max(.2,dt*4)):to;this.veil.setEnabled(this.black>.01);this.veil.material.alpha=Math.min(.999,this.black);
    this.track();this.clock=(this.clock||0)+dt;if(this.shown&&this.clock>.5){this.clock=0;this.paint()}this.aim()}
  // hands and what they point at
  track(){const C=this.input?.controllers||[];for(const h of this.hands){const c=C.find(c=>c.inputSource.handedness===h.side)||(h.side==='right'?C.find(c=>c.inputSource.handedness==='none'):null);h.c=c||null;h.root.setEnabled(!!c);if(!c){h.ray.setEnabled(false);h.dot.setEnabled(false);continue}
      const g=c.grip||c.pointer;if(h.kept!==c){h.kept=c;this.keep([c.pointer,...c.grip?[c.grip]:[]],[],[])}h.root.parent=h.aim.parent=this.zero;h.root.position.copyFrom(g.position);h.root.rotationQuaternion.copyFrom(g.rotationQuaternion);h.aim.position.copyFrom(c.pointer.position);h.aim.rotationQuaternion.copyFrom(c.pointer.rotationQuaternion);h.grip.setEnabled(!!c.grip&&c.inputSource.targetRayMode==='tracked-pointer'&&this.holding!==h)}}
  rayOf(h){h.aim.computeWorldMatrix(true);const m=h.aim.getWorldMatrix(),V3=BABYLON.Vector3;return new BABYLON.Ray(h.aim.getAbsolutePosition().clone(),V3.TransformNormal(V3.Forward(),m).normalize(),1000)}
  // where a ray meets the board: across and down, 0 to 1, and how far away
  onBoard(r){if(!this.shown)return null;const b=this.board,V3=BABYLON.Vector3,i=BABYLON.Matrix.Invert(b.computeWorldMatrix(true)),o=V3.TransformCoordinates(r.origin,i),d=V3.TransformNormal(r.direction,i),t=-o.z/d.z;if(!(t>0))return null;const x=(o.x+d.x*t)/.62+.5,y=.5-(o.y+d.y*t)/.62;return x>=0&&x<=1&&y>=0&&y<=(this.tall||1)?{x,y,t}:null}
  aim(){let hot=null;for(const h of this.hands){if(!h.c)continue;const r=this.rayOf(h),k=this.onBoard(r);let at=null;if(k){at=r.origin.add(r.direction.scale(k.t));const z=this.zone.find(z=>k.x*1024>z.x&&k.x*1024<z.x+z.w&&k.y*1024>z.y&&k.y*1024<z.y+z.h);if(z)hot=z.id}
      else if(this.book?.isOpen&&this.holding!==h){const p=this.book.point?.(r,h.drag?'move':'hover');if(p)at=p.pickedPoint||p}
      h.over=k;h.ray.setEnabled(!!at);h.dot.setEnabled(!!at);if(at){h.dot.position.copyFrom(at);h.ray.scaling.z=BABYLON.Vector3.Distance(at,r.origin)}}
    if(hot!==this.hot){this.hot=hot;this.paint(1)}}
  press(src,down){if(!this.on||this.isDark)return;const h=this.hands.find(h=>h.c?.inputSource===src);if(!h)return;this.track();const r=this.rayOf(h),k=this.onBoard(r),B=this.book;
    if(!down){if(h.drag){h.drag=0;B?.point?.(r,'up')}return}
    if(k){const z=this.zone.find(z=>k.x*1024>z.x&&k.x*1024<z.x+z.w&&k.y*1024>z.y&&k.y*1024<z.y+z.h);if(z){src.gamepad?.hapticActuators?.[0]?.pulse?.(.3,25);z.f()}return}
    if(B?.isOpen){if(this.holding===h){B.turn(1);return}if(B.point?.(r,'down')){h.drag=1;return}}
    const m=this.mark(r);if(m){this.story=m;this.show('mark');return}if(!src.gamepad||src.gamepad.buttons.length<4)this.open(!this.shown)} // bare hands have no menu button: a pinch at nothing opens the board
  squeeze(src){if(!this.on||this.isDark)return;const h=this.hands.find(h=>h.c?.inputSource===src);if(!h)return;if(h.side==='left'&&this.book)this.read();else if(h.side==='right'&&this.st.view==='driver')this.snd.whistle(1.3)}
  // a green ? within two and a half degrees of where the hand points
  mark(r){let b=.045,o=null;for(const p of this.st.marks.M||[]){if(!p.isEnabled())continue;const v=p.position.subtract(r.origin).normalize(),a=Math.acos(Math.min(1,BABYLON.Vector3.Dot(v,r.direction)));if(a<b){b=a;o=p.mark}}return o}
  // thumbsticks and buttons: left walks, right turns in steps of 30 degrees; with the book open a flick turns a page
  sticks(){const K=this.keys,st=this.st;let jx=0,jy=0;for(const h of this.hands){const g=h.c?.inputSource.gamepad;if(!g)continue;const a=g.axes,x=a.length>3?a[2]:a[0]||0,y=a.length>3?a[3]:a[1]||0,f=h.was.f?Math.abs(x)>.35:Math.abs(x)>.7,read=this.book?.isOpen,foot=st.view==='foot';
        if(h.side==='left'&&!(read&&!foot)){const d=st.view==='seat'&&!st.up?.6:.25,n=Math.hypot(x,y);if(n>d){const k=Math.min(1,(n-d)/(1-d))/n;jx=x*k;jy=-y*k}}
        else if(f&&!h.was.f){if(read)this.book.turn(x>0?1:-1);else if(h.side==='right'){this.turn+=Math.sign(x)*Math.PI/6}}h.was.f=f;
        const m=!!(g.buttons[4]?.pressed||g.buttons[5]?.pressed);if(m&&!h.was.m){this.open(!this.shown)}h.was.m=m;const c=!!g.buttons[3]?.pressed;if(c&&!h.was.c&&h.side==='right')this.need=1;h.was.c=c}
    if(jx||jy||this.walked){K.jx=jx;K.jy=jy;this.walked=!!(jx||jy)}}
  read(){const B=this.book;if(!B)return;if(B.isOpen){B.hide();B.hold?.(null);this.holding=null;return}const h=this.hands[0],V3=BABYLON.Vector3,held=h.c?.grip&&h.c.inputSource.targetRayMode==='tracked-pointer';if(held){B.hold(h.root,new V3(.1,.05,.08),new V3(.95,0,0));this.holding=h}else{B.hold(this.lap);this.holding=null}B.show();this.open(false)}
  // ---- the board: what the panels on the screen say, and their buttons
  open(on){if(on)this.show('menu');else{this.shown=false;this.page=null;this.board.setEnabled(false);this.zone=[];this.hot=null;this.said=null}}
  show(p){this.page=p;this.shown=true;this.said=null;const b=this.board,[y]=this.need?[0]:this.head(),a=p==='wait'?y:clamp(y,-2.6,2.6);b.position.set(Math.sin(a)*.72,p==='wait'?-.05:-.2,Math.cos(a)*.72);b.rotation.set(p==='wait'?0:.27,a,0);b.setEnabled(true);this.paint(1)}
  card(){for(const id of['trip','back']){const e=this.$(id);if(!e||e.hidden)continue;const T=[...e.children].filter(q=>!q.hidden&&!q.querySelector?.('button')&&q.tagName!=='BUTTON').map(q=>q.textContent.trim()).filter(Boolean),B=[...e.querySelectorAll('button')].filter(b=>!b.hidden&&!b.disabled);if(T.length||B.length)return{T,B}}return null}
  rows(){const st=this.st,v=st.view,S=(t,f,on)=>({t,f,on}),sit=x=>()=>{st.setView(x);this.paint(1)},cl=id=>()=>{this.$(id).click();this.paint(1)},in_=v!=='foot',R=[];
    R.push(in_?[S('Coach',sit('seat'),v==='seat'),S(st.train.electric?'Front end':'Engine cab',sit('driver'),v==='driver'),S('Front view',sit('front'),v==='front'),S('Get off',()=>{if(st.train.v<.5)sit('foot')();else this.note='Wait until the train stops.'})]:[S('Back on the train',()=>st.foots.aboard())]);
    if(v==='seat')R.push([S('Other window',cl('side')),S('Seat forward',cl('fwd')),S('Seat back',cl('aft')),...st.up?[S('Sit down',cl('sit'))]:[]]);
    R.push([S('Center my view',()=>this.need=1),S('Whistle',()=>st.train.electric?this.snd.bell():this.snd.whistle(1.3)),S(this.snd.on?'Sound off':'Sound on',cl('mute')),S('Picture: '+VR.SETS[this.lv][0],()=>{this.own=1;this.level((this.lv+1)%4);this.paint(1)})]);
    R.push([...this.book?[S(this.book.isOpen?'Close the book':'Read a book',()=>this.read())]:[],S('Close this board',()=>this.open(false)),S('Leave VR',()=>this.leave())]);return R}
  paint(now){if(!this.shown)return;const $=this.$,W=1024,x=this.paper.getContext(),F='"Zilla Slab",Georgia,serif',c=this.page==='menu'?this.card():null,R=this.page==='menu'?this.rows():[],where=$('where')?.textContent||'',clock=`${$('nowt').textContent}, ${$('nowd').textContent}`,mph=$('mph').textContent;
    const key=[this.page,where,clock,Math.round(mph/5),this.hot,this.note,c?.T.join(),c?.B.map(b=>b.textContent).join(),R.flat().map(b=>b.t+(b.on?1:0)).join(),this.story?.n,$('wtext').textContent].join('|');if(key===this.said)return;this.said=key;
    this.zone=[];let y=0;x.clearRect(0,0,W,W);x.fillStyle='#17332a';x.fillRect(0,0,W,W);x.strokeStyle='#e9b949';x.lineWidth=6;x.textBaseline='alphabetic';
    const text=(t,size,col,bold,max=20)=>{x.font=`${bold?700:500} ${size}px ${F}`;x.fillStyle=col;let l='',n=0;for(const w of String(t).split(/\s+/)){if(l&&x.measureText(l+' '+w).width>W-90){y+=size*1.22;x.fillText(l,45,y);l=w;if(++n>=max)return}else l=l?l+' '+w:w}if(l){y+=size*1.22;x.fillText(l,45,y)}},
      row=B=>{const w=(W-90-(B.length-1)*14)/B.length;y+=18;B.forEach((b,i)=>{const X=45+i*(w+14),id=y+':'+i,h=84;x.fillStyle=b.on?'#e9b949':id===this.hot?'#3b7562':'#21463a';x.strokeStyle=id===this.hot?'#fff':'#5d7a68';x.lineWidth=4;x.beginPath();x.rect(X,y,w,h);x.fill();x.stroke();let s=36;do{x.font=`700 ${s}px ${F}`}while(x.measureText(b.t).width>w-20&&--s>20);x.fillStyle=b.on?'#1c2a20':'#f6efdc';x.textAlign='center';x.fillText(b.t,X+w/2,y+h/2+s*.33);x.textAlign='left';this.zone.push({id,x:X,y,w,h,f:b.f})});y+=84};
    y=20;if(this.page==='wait'){y=60;text($('wtext').textContent,56,'#f6efdc',1);y+=10;text('One moment. The ride carries on by itself.',38,'#cfd3bd')}
    else if(this.page==='mark'){text(this.story.n,54,'#f6efdc',1);y+=10;text(this.story.t,38,'#cfd3bd',0,12);y+=10;row([{t:'Close',f:()=>this.open(false)}])}
    else{text(where,46,'#f6efdc',1,2);text(`${clock}.  ${mph} miles an hour`,34,'#cfd3bd',0,2);if(c){y+=14;c.T.slice(0,4).forEach((t,i)=>text(t,i?32:38,i?'#cfd3bd':'#e9b949',!i,2));for(let i=0;i<c.B.length;i+=2)row(c.B.slice(i,i+2).map(b=>({t:b.textContent,f:()=>{b.click();this.paint(1)}})))}for(const r of R)if(r.length)row(r);if(this.note){text(this.note,34,'#e9b949');clearTimeout(this.nt);this.nt=setTimeout(()=>{this.note=null},4000)}}
    y=Math.min(W,y+36);this.tall=y/W;x.clearRect(0,y,W,W-y);x.strokeStyle='#e9b949';x.lineWidth=8;x.strokeRect(4,4,W-8,y-8);this.paper.hasAlpha=true;this.board.material.opacityTexture=this.paper;this.paper.update()}
  // ---- steadiness
  // A landscape is up to 16 km wide, and the graphics card counts in steps of a millimetre out there: on a screen nobody sees that, in a headset the coach would shiver.
  // So every corner is first taken relative to the eye (exact), then turned; and what is lost in the position of the eye itself is handed over in the last column of 'projection'.
  // Only where a headset can be used; everyone else keeps the engine as it is.
  static async steady(engine){try{if(!engine.supportsUniformBuffers||!await Promise.race([navigator.xr?.isSessionSupported?.('immersive-vr'),new Promise(r=>setTimeout(r,1500))]))return}catch(e){return}const S=BABYLON.Effect.ShadersStore,k='defaultVertexShader',a='#else\ngl_Position=viewProjection*worldPos;';if(S[k]?.split(a).length===2){S[k]=S[k].replace(a,'#else\ngl_Position=viewProjection*vec4(worldPos.xyz-vEyePosition.xyz,0.0)+projection[3];');VR.fine=true}}
  exact(){const sc=this.sc,c=sc.activeCamera,u=sc.getSceneUniformBuffer();if(!VR.fine||!c?.rigParent)return;const V3=BABYLON.Vector3,z=this.zero,r=this.rig,q=c.position.clone().applyRotationQuaternionInPlace(z.rotationQuaternion).addInPlace(z.position),a=r.rotation.y,s=Math.sin(a),k=Math.cos(a),f=Math.fround,g=c.globalPosition;
    // the eye as it should be, less the eye as the card knows it
    const d=[r.position.x+q.x*k+q.z*s-f(g.x),r.position.y+q.y-f(g.y),r.position.z-q.x*s+q.z*k-f(g.z)],T=sc.getTransformMatrix().m,P=this.proj??=new BABYLON.Matrix();P.copyFrom(c.getProjectionMatrix());const o=P.toArray().slice();for(let i=0;i<4;i++)o[12+i]-=d[0]*T[i]+d[1]*T[4+i]+d[2]*T[8+i];BABYLON.Matrix.FromArrayToRef(o,0,P);u.updateMatrix('projection',P)}
  // ---- speed
  level(i){this.lv=i;this.st.vrDials(VR.SETS[i][1])}
  // too slow for the headset: one step down, and again after a while. Never up by itself, so that the picture does not go back and forth
  speed(dt){const p=this.pace,t=performance.now();if(t<p.from||this.own)return;p.n++;p.t+=dt;if(p.n<120)return;const want=1/(this.session.frameRate||72);this.mean=p.t/p.n;p.n=p.t=0;if(this.mean>want*1.25&&this.lv>0&&!this.st.making){this.level(this.lv-1);p.from=t+4000}}
  // Both eyes see nearly the same things, so what is in view is looked up once, for the two of them together, and only drawn twice
  eyes(on){const sc=this.sc;if(!on){delete sc._evaluateActiveMeshes;sc.onBeforeCameraRenderObservable.remove(this.fine);sc._projectionUpdateFlag=-1;return}this.fine=sc.onBeforeCameraRenderObservable.add(()=>this.exact());const look=sc._evaluateActiveMeshes,P=Array.from({length:6},()=>new BABYLON.Plane(0,0,0,0));let done=-1;
    sc._evaluateActiveMeshes=()=>{const R=this.xr.camera.rigCameras,i=R.indexOf(sc.activeCamera),f=sc.getFrameId();if(i===1&&done===f)return void sc._renderingManager.resetSprites();
      if(i===0&&R.length>1){const F=sc._frustumPlanes,o=R[1];BABYLON.Frustum.GetPlanesToRef(o.getViewMatrix().multiply(o.getProjectionMatrix()),P);const L=R[0].isRightCamera?2:3;F[L].copyFrom?F[L].copyFrom(P[L]):(F[L].normal.copyFrom(P[L].normal),F[L].d=P[L].d);for(const q of F)q.d+=.1;done=f}
      look.call(sc)};}
}
SL.fn(VR.prototype.track,function*(){const C=this.input?.controllers||[];for(const h of this.hands){if(SL.due())yield;{const c=C.find(c=>c.inputSource.handedness===h.side)||(h.side==='right'?C.find(c=>c.inputSource.handedness==='none'):null);h.c=c||null;h.root.setEnabled(!!c);if(!c){h.ray.setEnabled(false);h.dot.setEnabled(false);continue}
      const g=c.grip||c.pointer;if(h.kept!==c){h.kept=c;if(SL.due())yield;this.keep([c.pointer,...c.grip?[c.grip]:[]],[],[])}h.root.parent=h.aim.parent=this.zero;h.root.position.copyFrom(g.position);h.root.rotationQuaternion.copyFrom(g.rotationQuaternion);h.aim.position.copyFrom(c.pointer.position);h.aim.rotationQuaternion.copyFrom(c.pointer.rotationQuaternion);h.grip.setEnabled(!!c.grip&&c.inputSource.targetRayMode==='tracked-pointer'&&this.holding!==h)}}});
