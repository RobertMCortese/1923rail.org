// Real recordings, cut by tools/snd_cut.py. Trains and farm animals: USC Optical Sound Effects Library and Sunset Editorial, archive.org
// (CC0). Birds: US National Park Service sound libraries, and two public-domain recordings from radio aporee.
// Town life (snd/people.mp3): the same USC library, street noise of the 1920s to 1940s, voices, children, hooves and Model T Fords; house sparrows from
// radio aporee (public domain mark). Cut by tools/net/people_cut.py.
// Mourning dove (snd/dove.mp3): davidells, CC BY-SA 3.0. Until they have loaded, or if they cannot be, simple sounds made in the browser stand in.
'use strict';
// Seasons follow the bar chart for Santa Cruz County at en.wikipedia.org/wiki/List_of_birds_of_Santa_Cruz_County,_California
// Birds of these counties: which recordings, where they live (how strongly each kind of place draws them), how much they sing in
// spring, summer, fall and winter, where they sit, how loud, how far they carry, and the pause between songs in seconds
const BIRDS={
  jay:{c:['jay0','jay1'],at:{conifer:1.9,oak:.7},y:[1,1,1,.9],perch:'tree',v:.55,gap:[2,9],max:3},
  thrush:{c:['thrush0','thrush1'],at:{conifer:1.1},y:[1,.8,.1,.15],perch:'tree',v:.5,gap:[2,6]},
  pewee:{c:['beers0','beers1'],at:{conifer:.7},y:[1,.7,0,0],perch:'top',v:.45,gap:[4,10],far:190,max:1},
  dipper:{c:['dipper0','dipper1'],at:{creek:.25},y:[1,.5,.5,.8],perch:'ground',v:.35,gap:[3,9],max:1},
  raven:{c:['raven0','raven1'],at:{conifer:.18,open:.12,shore:.12},y:[1,1,1,1],perch:'air',v:.7,gap:[3,14],far:280,max:1,fly:1},
  flicker:{c:['flicker0'],at:{oak:.4,conifer:.2,fruit:.15},y:[1,.5,.7,.8],perch:'top',v:.45,gap:[6,18],max:1},
  towhee:{c:['towhee0','towhee1'],at:{oak:.55,creek:.3,conifer:.15},y:[1,.8,.4,.4],perch:'tree',low:1,v:.45,gap:[4,10]},
  vireo:{c:['vireo0','vireo1'],at:{creek:.6,oak:.35},y:[1,.8,0,0],perch:'tree',v:.4,gap:[2,7]},
  robin:{c:['robin0','robin1','robin2'],at:{town:.8,fruit:.7,creek:.3,conifer:.12},y:[1,.7,.12,.35],perch:'tree',v:.45,gap:[2,7]},
  dove:{c:['dove0'],at:{fruit:.6,town:.5,oak:.3,open:.2},y:[1,1,.3,.08],perch:'tree',v:.5,gap:[7,18]},
  hawk:{c:['hawk0','hawk1'],at:{open:.14,oak:.14,fruit:.08},y:[1,.8,.8,.8],perch:'air',v:.8,gap:[10,30],far:280,max:1,fly:1},
  lark:{c:['lark0','lark1','lark2','mead0','mead1'],at:{open:.9,fruit:.12},y:[1,.7,.7,.8],perch:'ground',v:.5,gap:[4,11],far:180},
  savannah:{c:['savan0','savan1'],at:{open:.4,shore:.4},y:[.8,.6,.15,.15],perch:'ground',v:.35,gap:[4,10]},
  killdeer:{c:['kill0','kill1'],at:{open:.3,wet:.5,shore:.25},y:[.7,.7,.9,1.1],perch:'ground',v:.4,gap:[4,14],max:1,fly:1},
  blackbird:{c:['red0','red1','red2'],at:{wet:2.2,open:.12},y:[1,.8,.7,.7],perch:'ground',v:.45,gap:[2,7],max:4},
  yellowthroat:{c:['yell0','yell1'],at:{wet:.8},y:[1,.8,.1,.1],perch:'ground',v:.4,gap:[4,10]},
  coot:{c:['coot0','coot1'],at:{wet:.8},y:[1,.7,1,1.2],perch:'ground',v:.45,gap:[3,12]},
  duck:{c:['duck0'],at:{wet:.4},y:[1,.6,.8,1],perch:'ground',v:.45,gap:[9,30],max:1},
  swallow:{c:['swallow'],at:{creek:.12,town:.15,wet:.3},y:[1,.8,0,0],perch:'air',v:.3,gap:[4,12],far:110,max:1},
  crowned:{c:['crown0','crown1'],at:{shore:1.1,town:.18,open:.15},y:[1,.7,.7,.9],perch:'ground',v:.45,gap:[4,10]},
  gull:{c:['gull0','gull1','gull2','gull3','wgull0','wgull1'],at:{shore:3.4,wet:.25},y:[1,1,1,1],perch:'air',v:.55,gap:[2,10],far:260,max:5,fly:1},
  // the two birds of paved streets
  sparrow:{c:['sparrow0','sparrow1','sparrow2'],at:{town:.8,city:1.6},y:[1,1,.8,.8],perch:'eave',v:.32,gap:[4,12],far:90},
  pigeon:{c:['pigeon0','pigeon1'],at:{city:1},y:[1,1,1,1],perch:'eave',v:.4,gap:[5,14],far:80},
  // wintering sandhill cranes and geese over the San Joaquin plain, from October to March (National Park Service recording, public domain)
  crane:{on:/^W[F-I]$/,c:['crane0','crane1','crane2'],at:{open:.4},y:[.05,0,.4,.9],perch:'air',v:.6,gap:[8,26],far:400,max:1,fly:1},
  goose:{on:/^W[F-I]$/,c:['goose0','goose1','goose2'],at:{open:.5},y:[.12,0,.45,1.1],perch:'air',v:.6,gap:[6,22],far:320,max:1,fly:1},
  owl:{night:1,c:['owl0','owl1'],at:{conifer:.5,oak:.6,fruit:.2,open:.1,town:.2},y:[.8,.6,1,1.2],perch:'tree',v:.7,gap:[9,30],far:260},
  coyote:{night:1,c:['coyote0'],at:{open:.2,oak:.15},y:[.8,.8,1,1],perch:'ground',v:.7,gap:[25,60],far:420,max:1}};
// kinds that live where there are few trees or none: the open fields, the marsh, the sea, the street. The rest need trees
const TREELESS={goose:1,crane:1,hawk:1,raven:1,lark:1,savannah:1,killdeer:1,blackbird:1,yellowthroat:1,coot:1,duck:1,swallow:1,crowned:1,gull:1,sparrow:1,pigeon:1,coyote:1,dipper:1};
class Sound{
  constructor(){this.on=true;this.near_={t:0,b:0,H:[],city:0};this.ear={x:0,y:0,z:0,yaw:0,v:[0,0,0],up:0};this.L={};this.V=[];this.birds=[];this.td=1;this.tm={};this.n=0;SURF.snd=this}
  start(){if(this.c){this.c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.c=new A();
    this.out=c.createGain();this.out.gain.value=this.on?.8:0;const k=c.createDynamicsCompressor();k.threshold.value=-16;k.ratio.value=5;k.attack.value=.004;k.release.value=.18;this.out.connect(k);k.connect(c.destination);
    const b=this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    // an echo for the canyon walls and, stronger, for the tunnels
    const e=c.createBuffer(2,c.sampleRate*2.2,c.sampleRate);for(let h=0;h<2;h++){const q=e.getChannelData(h);let y=0;for(let i=0;i<q.length;i++){const t=i/c.sampleRate;y+=(Math.random()*2-1-y)*(.5-.17*t);q[i]=y*Math.exp(-t*2.6)*(t<.03?t/.03:1)}}
    this.echo=c.createGain();this.echo.gain.value=.5;const cv=c.createConvolver();cv.buffer=e;this.echo.connect(cv);cv.connect(this.out);
    // everything the train makes comes from where the train is
    this.train=c.createGain();this.tpan=c.createStereoPanner?c.createStereoPanner():c.createGain();this.tlow=c.createBiquadFilter();this.tlow.type='lowpass';this.tlow.frequency.value=16000;this.train.connect(this.tlow);this.tlow.connect(this.tpan);this.tpan.connect(this.out);this.tsend=c.createGain();this.tsend.gain.value=.12;this.tlow.connect(this.tsend);this.tsend.connect(this.echo);
    // a tunnel's own echo: close walls, so it starts at once, is short and loses its high notes first. Joined up at the first tunnel, so it costs nothing before
    const u=c.createBuffer(2,c.sampleRate*1.5|0,c.sampleRate);for(let h=0;h<2;h++){const q=u.getChannelData(h);let y=0;for(let i=0;i<q.length;i++){const t=i/c.sampleRate;y+=(Math.random()*2-1-y)*(.1+.45*Math.exp(-t*5));q[i]=y*Math.exp(-t*4.9)}for(const[a,g]of[[.007,1],[.0135,-.8],[.021,.62],[.029,-.48],[.041,.36]])q[(a*(1+h*.09))*c.sampleRate|0]+=g*.9}
    this.bore=c.createConvolver();this.bore.buffer=u;this.bore.connect(this.out);
    // the wheels and the car round you (body), and everything out in the open air (air), which stays behind at the mouth
    const road=()=>{const g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=20000;g.connect(f);f.connect(this.out);return[g,f]};[this.body,this.blow]=road();[this.air,this.alow]=road();
    this.bsend=c.createGain();this.bsend.gain.value=0;this.blow.connect(this.bsend);this.usend=c.createGain();this.usend.gain.value=0;this.tlow.connect(this.usend);this.bored=0;this.deep=this.hid=this.seat_=undefined;
    this.rumble=this.loop(140,'lowpass',this.body);this.wind=this.loop(520,'bandpass',this.air);this.hiss=this.loop(3800,'highpass',this.body);this.phase=0;this.joint=0;this.load()}
  async load(){try{const T=await(await fetch('snd/clips.json',{cache:'no-cache'})).json(),B={};await Promise.all(Object.keys(T).map(async k=>{const a=await(await fetch('snd/'+k+'.mp3')).arrayBuffer(),b=await new Promise((y,n)=>this.c.decodeAudioData(a,y,n)),d=b.getChannelData(0);
        // the tick near the start shows how much silence this browser's decoder put in front
        let m=0,at=.1;for(let i=0;i<b.sampleRate*.35;i++)if(Math.abs(d[i])>m){m=Math.abs(d[i]);at=i/b.sampleRate}const off=m>.2?at-.1003:0;for(const n in T[k]){const q=T[k][n];B[n]={b,at:q[0]+off,len:q[1],a:q[2],z:q[3]}}}));this.B=B;this.ready=1}catch(e){this.err=String(e)}}
  loop(f,type,to){const c=this.c,s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;s.loop=true;q.type=type;q.frequency.value=f;g.gain.value=0;s.connect(q);q.connect(g);g.connect(to||this.out);s.start();return g.gain}
  // the page is in the background: everything falls silent but the conductor
  hush(on){this.far=on;const c=this.c;if(!c)return;if(!on){if(c.state!=='running')c.resume?.();return}const t=c.currentTime;for(const k in this.L){const l=this.L[k];l.g.gain.setTargetAtTime(l.v=0,t,.4)}for(const g of[this.rumble,this.wind,this.hiss])g.setTargetAtTime(0,t,.4)}
  mute(m){this.on=!m;if(this.c)this.out.gain.setTargetAtTime(m?0:.8,this.c.currentTime,.05)}
  // one clip, once: o = {rate, pan, low (muffling), echo, cut (seconds before it fades), wait, to}
  play(n,vol,o={}){const q=this.B?.[n];if(!q||vol<.002||!this.on||this.far&&!n.startsWith('call '))return null;const c=this.c,t=c.currentTime+(o.wait||0),s=c.createBufferSource(),g=c.createGain();s.buffer=q.b;const r=o.rate||1;s.playbackRate.value=r;g.gain.value=vol;let e=s,lp=null,pn=null;
    if(o.dop)s.detune&&(s.detune.value=1200*Math.log2(o.dop));if(o.to&&o.to===this.train&&s.detune){s.detune.value=1200*Math.log2(this.td);this.V.push({train:1,s,end:t+(o.hold?20:q.len/r)})}if(o.low){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.low;e.connect(f);e=f;lp=f}e.connect(g);e=g;if(o.pan!=null&&c.createStereoPanner){const p=pn=c.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);e.connect(p);e=p}e.connect(o.to||this.out);if(o.echo){const w=c.createGain();w.gain.value=o.echo;e.connect(w);w.connect(this.echo)}
    if(o.hold){s.loop=true;s.loopStart=q.at+q.a;s.loopEnd=q.at+q.z;s.start(t,q.at);return{s,g,t}}const len=q.len;if(o.cut&&o.cut<len/r){g.gain.setValueAtTime(vol,t+o.cut*.7);g.gain.linearRampToValueAtTime(0,t+o.cut);s.start(t,q.at,o.cut*r+.02)}else s.start(t,q.at,len);return{s,g,t,lp,pn,end:t+len/r}}
  pick(p,n){let i;do i=Math.random()*n|0;while(n>1&&i===this['_'+p]);this['_'+p]=i;return p+i}
  // a steady sound that is always running and only gets louder or softer; made the first time it is needed
  hum(n,vol,rate=1,pan=0,to){const c=this.c;let l=this.L[n];if(!l){if(vol<.003||!this.B?.[n])return;const q=this.B[n],s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;s.buffer=q.b;s.loop=true;s.loopStart=q.at+q.a;s.loopEnd=q.at+q.z;g.gain.value=0;s.connect(g);if(p){g.connect(p);p.connect(to||this.out)}else g.connect(to||this.out);s.start(0,q.at+q.a+Math.random()*(q.z-q.a));l=this.L[n]={s,g,p}}
    const t=c.currentTime,far=(a,b,e)=>a==null||Math.abs(a-b)>e;if(far(l.v,vol,vol?.004+vol*.015:0))l.g.gain.setTargetAtTime(l.v=vol,t,.25);if(far(l.r,rate,.004))l.s.playbackRate.setTargetAtTime(l.r=rate,t,.2);if(l.p&&far(l.pan,pan,.02))l.p.pan.setTargetAtTime(clamp(l.pan=pan,-1,1),t,.15)}
  // where a spot is, heard from the ear: distance (height counts too), side, and how much passing it raises or lowers the pitch (Doppler)
  from(x,z,y){const e=this.ear;y??=this.W?this.W.h(x,z)+1.4:e.y;const dx=x-e.x,dy=y-e.y,dz=z-e.z,d=Math.hypot(dx,dy,dz)||.01,f=Math.min(1,d/6);return[d,(dx*Math.cos(e.yaw)-dz*Math.sin(e.yaw))/d*f*.85,1+(dx*e.v[0]+dy*e.v[1]+dz*e.v[2])/d*f/343]}
  heard(q){const[d,pan,dop]=this.from(q.x,q.z,q.y);return[d>q.far?0:q.vol*(12/(12+d))*Math.min(1,(q.far-d)/q.far*2.5)*(this.ear.seat?.6:1),pan,dop,clamp((this.ear.seat?7000:17000)-d*70,2400,17000),d]}
  // sounds in the air follow their spot while you move past
  follow(t){this.V=this.V.filter(q=>q.end>t);for(const q of this.V){if(q.train){q.s.detune.setTargetAtTime(1200*Math.log2(this.td),t,.05);continue}const[v,pan,dop,low]=this.heard(q);q.g.gain.setTargetAtTime(v,t,.05);q.pn?.pan.setTargetAtTime(clamp(pan,-1,1),t,.05);q.lp?.frequency.setTargetAtTime(low,t,.08);q.s.detune?.setTargetAtTime(1200*Math.log2(dop),t,.05)}}
  at(n,x,z,vol,far,o={}){if(!this.ready)return null;const k={x,z,y:o.y,vol,far},[v,pan,dop,low,d]=this.heard(k);if(!v)return null;const p=this.play(n,v,{pan,dop,low,to:this.air,echo:clamp(d/220,.05,.5)*(1-(this.deep||0)),...o});if(p)this.V.push(Object.assign(k,p));return p}
  // ---- stand-ins
  hit(vol,f,len,q=1){const c=this.c,t=c.currentTime,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b);b.connect(g);g.connect(this.out);s.start(t,Math.random()*1.5,len+.05)}
  whistle(long=1.6){SURF.horn=SURF.t;if(!this.c||this.far)return;const c=this.c,t=c.currentTime;
    if(this.ready){const v=.62*clamp(1.12-(this.dist||0)/700,.12,1)*(this.ear.seat?.7:1),w=this.play('whistle',v*(this.electric?.6:1),{hold:1,rate:this.boat?.6:this.electric?1.34:1,to:this.train,echo:.55}),e=t+Math.max(.35,long);if(w){w.g.gain.setValueAtTime(v,e);w.g.gain.linearRampToValueAtTime(v*.35,e+.16);w.g.gain.linearRampToValueAtTime(0,e+.42);w.s.playbackRate.setValueAtTime(1,e);w.s.playbackRate.linearRampToValueAtTime(.93,e+.4);w.s.stop(e+.5)}return}
    const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+.12);g.gain.setValueAtTime(.13,t+long);g.gain.linearRampToValueAtTime(0,t+long+.35);g.connect(this.out);
    for(const f of[311,370,466,554]){for(const m of[1,2]){const o=c.createOscillator(),v=c.createGain();o.type=m===1?'triangle':'sine';o.frequency.setValueAtTime(f*m*.94,t);o.frequency.linearRampToValueAtTime(f*m,t+.16);o.frequency.setValueAtTime(f*m,t+long);o.frequency.linearRampToValueAtTime(f*m*.9,t+long+.35);v.gain.value=m===1?.7:.16;o.connect(v);v.connect(g);o.start(t);o.stop(t+long+.4)}}
    this.hit(.1,2600,long,.6)}
  pour(v){if(this.c&&v>0)this.hit(.09*v,1500,.55,.7)}
  bark(vol,size,x,z){if(this.ready){const big=size>1.02;this.at(this.pick(big?'woof':'bark',big?3:5),x??this.ear.x,z??this.ear.z,vol*3.2,120,{rate:clamp(1.12/size,.85,1.3)});return}
    const c=this.c,t=c.currentTime,o=c.createOscillator(),g=c.createGain(),b=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(520/size,t);o.frequency.exponentialRampToValueAtTime(210/size,t+.13);b.type='bandpass';b.frequency.value=900/size;b.Q.value=1.1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0006,t+.17);o.connect(b);b.connect(g);g.connect(this.out);o.start(t);o.stop(t+.2);this.hit(vol*.5,1100/size,.1,1)}
  wings(x,z,v=1){if(this.ready)this.at(this.pick('wings',2),x,z,.55*v,90)}
  bell(){if(!this.c||this.far)return;if(this.electric&&this.ready){this.gn=!this.gn;this.play(this.gn?'gong0':'gong1',.55*clamp(1.15-(this.dist||0)/300,.05,1)*(this.ear.seat?.6:1),{to:this.train,echo:.12});return}if(this.ready){this.bn=((this.bn||0)+1)%3;this.play('bell'+this.bn,.34*clamp(1.15-(this.dist||0)/420,.06,1)*(this.ear.seat?.6:1),{to:this.train});return}const c=this.c,t=c.currentTime;for(const[f,v]of[[880,.12],[1870,.07],[2790,.04]]){const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+1.3);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+1.35)}}
  // ---- every frame. env = {view, dt, cam, yaw, world}
  step(tr,ds,inside,tunnel,dist,env){if(!this.c||!this.on)return;const v=tr.v,t=this.c.currentTime,near=clamp(1.25-dist/260,.08,1)*(inside?.5:1);this.dist=dist;
    if(env){const e=this.ear,y=env.yaw;const dt=env.dt*(env.k||1);if(dt>0){const c=env.cam,n=[(c.x-e.x)/dt,(c.y-e.y)/dt,(c.z-e.z)/dt],a=1-Math.exp(-env.dt/.12);if(Math.hypot(...n)>75)e.v=[0,0,0];else for(let i=0;i<3;i++)e.v[i]+=(n[i]-e.v[i])*a}e.x=env.cam.x;e.y=env.cam.y;e.z=env.cam.z;e.yaw=y;const W=env.world;e.up=Math.max(0,e.y-W.h(clamp(e.x,0,W.X1),clamp(e.z,0,W.Z1)));
      // riding along, you hear your own engine at its true pitch; from the ground it is higher coming and lower going
      const P=tr.loco.m.position,q=this.px;this.td=1;if(q&&dt>0&&env.view==='foot'){const dx=P.x-e.x,dy=P.y+2-e.y,dz=P.z-e.z,d=Math.hypot(dx,dy,dz)||1,f=Math.min(1,d/8),s=[(P.x-q[0])/dt,(P.y-q[1])/dt,(P.z-q[2])/dt];if(Math.hypot(...s)<60)this.td=clamp((343+(dx*e.v[0]+dy*e.v[1]+dz*e.v[2])/d*f)/(343+(dx*s[0]+dy*s[1]+dz*s[2])/d*f),.8,1.25)}if(dt>0)this.px=[P.x,P.y,P.z];this.follow(t);e.seat=inside;e.in=inside||env.view==='driver'}
    if(this.ready&&env){this.wind.setTargetAtTime(clamp(v/30,0,1)*.05,t,.3);this.rumble.setTargetAtTime(clamp(v/22,0,1)*(.1+.2*(env.deep??(tunnel?1:0)))*near,t,.2);this.hiss.setTargetAtTime(0,t,.2);this.real(tr,ds,tunnel,near,env,t);this.nature(tr,tunnel,env);return}
    this.rumble.setTargetAtTime(clamp(v/22,0,1)*(tunnel?.75:.4)*near,t,.2);this.wind.setTargetAtTime(clamp(v/30,0,1)*.07,t,.3);this.hiss.setTargetAtTime((v<.3?.012:tr.brake*.05*clamp(v/4,0,1))*near,t,.2);
    this.phase+=ds/(Math.PI*2*.74)*4;if(this.phase>=1){this.phase%=1;this.n++;if(v<20||this.n%2)this.hit((.1+tr.throttle*.42)*near*(tunnel?1.2:1)*(this.n%4?.85:1),clamp(230+v*14,230,560),clamp(.34-v*.012,.09,.34),.8)}
    this.joint+=ds;if(this.joint>10){this.joint%=10;this.hit(.12*near,900,.05,2);setTimeout(()=>this.hit(.09*near,820,.05,2),clamp(2400/Math.max(v,1),50,900))}}
  bores(deep,hid,t,seat){const far=(k,v)=>{if(Math.abs((this[k]??-1)-v)<.004&&(v>0&&v<1||this[k]===v))return false;this[k]=v;return true};hid*=1-deep;const a=far('deep',deep),b=far('hid',hid),s=far('seat_',seat?1:0);if(!a&&!b&&!s)return;
    if(!this.bored&&deep+hid>0){this.bored=1;this.bsend.connect(this.bore);this.usend.connect(this.bore)}
    const to=(p,v)=>p.setTargetAtTime(v,t,.15);to(this.bsend.gain,deep*(seat?1.2:1.4)+hid*.7);to(this.usend.gain,deep*(seat?1.4:1.7)+hid*1.2);to(this.echo.gain,.5-.32*deep);
    to(this.air.gain,(1-deep)**1.5);to(this.alow.frequency,20000*.04**deep);to(this.body.gain,1-.55*hid);to(this.blow.frequency,20000*.04**hid)}
  real(tr,ds,tunnel,near,env,t){const deep=env.deep??(tunnel?1:0),hid=(env.hid||0)*(1-deep);this.bores(deep,env.hid||0,t,env.view==='seat');const v=tr.v,B=this.train,th=tr.throttle,seat=env.view==='seat',cab=env.view==='driver',P=tr.loco.m.position,[,pan]=this.from(P.x,P.z),R=Math.random,dt=env.dt;
    this.tpan.pan?.setTargetAtTime(cab?0:pan*(seat?.4:.8),t,.12);this.tlow.frequency.setTargetAtTime(clamp(17000-(this.dist||0)*38,2600,17000)*(seat?.45:1)*.1**hid,t,.2);this.tsend.gain.setTargetAtTime(.12,t,.4);
    if(tr.boat){this.sea(tr,near,env,t);return}if(tr.electric){this.car(tr,ds,tunnel,near,env,t);return}
    if(this.L.motor)this.hum('motor',0);
    // four exhaust beats to each turn of the drivers. Single beats when slow, then a recording of a running engine takes over
    const bps=v/(Math.PI*2*.74)*4,mixr=clamp((bps-7)/2.6,0,1),work=.13+th*.6;
    this.phase+=ds/(Math.PI*2*.74)*4;if(this.phase>=1){this.phase%=1;this.n++;if(mixr<1&&v>.05){const a=near*(1-mixr)*(this.n%4===1?1:this.n%2?.86:.78)*(.93+R()*.12),cut=clamp(1.5/bps,.13,.95);this.play(this.pick('ch',8),a*work*.8,{rate:.9+v*.012+th*.05,cut,to:B});if(th>.15)this.play(this.pick('big',4),a*th*.62*clamp(1.2-v/13,.2,1),{rate:.95+v*.01,cut:Math.min(cut,.6),to:B})}}
    this.hum('run',near*mixr*(.16+th*.75),clamp(bps/10.2,.75,1.5)*this.td,0,B);
    this.hum('idle',near*clamp(1-v/2.2,0,1)*.42*(cab?.8:1),this.td,0,B);
    // wheels: a rolling bed, joints under the nearest wheels, and the coach body around you
    const roll=clamp(v/15,0,1.2);this.hum('roll',(cab?.2:seat?.12:.5*clamp(1.2-(this.dist||0)/190,.04,1))*roll*(1+.7*deep),(.72+v*.022)*this.td,0,this.body);this.hum('coach',seat?roll*.6*(1+.4*deep):cab?roll*.12:0,.72+v*.02,0,this.body);this.hum('inside',seat?roll*.42:cab?roll*.45:0,.78+v*.016,0,this.body);
    this.joint+=ds;if(this.joint>10){this.joint%=10;const q=(cab||seat?.5:.5*clamp(1.15-(this.dist||0)/110,0,1))*clamp(.35+v/16,0,1),g=2.1/Math.max(v,.7);if(q>.01&&v>.4){const A=(w,m)=>this.play(this.pick('click',6),q*m*(.85+R()*.3),{wait:w,to:this.body,rate:.82+R()*.12,pan:cab?0:(R()-.5)*.3});A(0,1);A(g,.9);const far=9.5/Math.max(v,.7);if(far<2.5){A(far,.45);A(far+g,.4)}}}
    // the cars sway, creak and knock now and then
    if(v>4&&(cab||seat||(this.dist||0)<60)){this.tm.sw=(this.tm.sw??5)-dt*clamp(v/11,.4,1.5);if(this.tm.sw<0){this.tm.sw=5+R()*13;const m=seat?.3:cab?.2:.12,x=R();this.play(x<.4?'creak0':x<.7?'creak1':'bump',m*(.6+R()*.5),{to:this.body,rate:.78+R()*.3,pan:(R()-.5)*1.2,low:seat?5200:0})}}
    // slack running out as it starts, brakes as it stops, steam let go while it waits
    if(v>.12&&this.rest){this.rest=0;this.sq=0;this.play('couple',.4*near*(seat?1.6:1),{to:B});if(!seat)this.play('vent1',.3*near,{to:B,wait:.3})}
    if(v<.02){if(!this.rest&&this.sq)this.play('bump',.35*(cab||seat?1:near),{rate:.85});this.rest=1;this.tm.vent=(this.tm.vent??3)-dt;if(this.tm.vent<0){this.tm.vent=11+R()*16;this.play(this.pick('vent',2),.26*near,{to:B,rate:.9+R()*.15})}}
    if(!this.sq&&tr.brake>.15&&v<3.6&&v>1){this.sq=1;this.play('squeal',.2*near*(seat?1.5:1),{to:B,rate:.9+R()*.12})}if(v>6)this.sq=0}
  // a ferry: water along the hull, the slow beat of the paddles or the hum of the screws, a low engine
  sea(tr,near,env,t){const v=tr.v,seat=env.view==='seat',cab=env.view==='driver',R=Math.random,k=clamp(v/6,0,1.2),dt=env.dt;for(const n of['run','roll','coach'])if(this.L[n])this.hum(n,0);
    this.hum('motor',near*clamp(v/2,0,1)*(.1+tr.throttle*.16)*(cab?.5:1),.34+v*.02,0,this.train);this.hum('inside',(seat||cab?.16:.05)*k,.5+v*.02,0,this.body);this.hum('brook',near*(.1+.4*k),.62+v*.03,0,this.body);this.hiss.setTargetAtTime(0,t,.2);
    if(tr.o.wheel){this.phase=(this.phase||0)+tr.v*dt/3.1;if(this.phase>=1){this.phase%=1;this.hit(.07*near*k*(.8+R()*.4),150,.3,.7)}}
    this.tm.gull=(this.tm.gull??6)-dt;if(v>.12)this.rest=0;if(v<.02&&!this.rest){this.rest=1;this.play('bump',.2*near,{rate:.55})}if(v>1&&(this.tm.sw=(this.tm.sw??9)-dt)<0){this.tm.sw=9+R()*16;this.play(R()<.5?'creak0':'creak1',(seat?.2:.1)*(.6+R()*.5),{to:this.body,rate:.6+R()*.2,pan:(R()-.5)*1.2})}}
  // the electric car: motors and gears that rise in pitch with the speed, wheels, rail joints, the air pump now and then, and brakes
  car(tr,ds,tunnel,near,env,t){const v=tr.v,B=this.train,th=tr.throttle,seat=env.view==='seat',cab=env.view==='driver',in_=seat||cab,R=Math.random,k=clamp(v/13,0,1.4);for(const n of['run','idle'])if(this.L[n])this.hum(n,0);
    this.hum('motor',near*clamp(v/2.5,0,1)*(.3+th*.4)*(in_?.8:1),clamp(.42+v*.052,.42,1.5)*this.td,0,B);
    this.hum('roll',(in_?.16:.42*clamp(1.2-(this.dist||0)/170,.04,1))*k,(.76+v*.022)*this.td,0,this.body);this.hum('inside',in_?k*.4:0,.82+v*.016,0,this.body);this.hum('coach',seat?k*.3:cab?k*.12:0,.8+v*.02,0,this.body);
    this.joint+=ds;if(this.joint>10){this.joint%=10;const q=(in_?.42:.5*clamp(1.15-(this.dist||0)/110,0,1))*clamp(.35+v/16,0,1),g=1.9/Math.max(v,.7);if(q>.01&&v>.4){const A=(w,m)=>this.play(this.pick('click',6),q*m*(.85+R()*.3),{wait:w,to:this.body,rate:.9+R()*.12,pan:(R()-.5)*.3});A(0,1);A(g,.9);const far=7.9/Math.max(v,.7);if(far<2.5){A(far,.5);A(far+g,.45)}}}
    this.hiss.setTargetAtTime(tr.pump?.014*near:0,t,.2);
    if(v>4&&(in_||(this.dist||0)<60)){this.tm.sw=(this.tm.sw??5)-ds/v*clamp(v/11,.4,1.5);if(this.tm.sw<0){this.tm.sw=6+R()*13;const x=R();this.play(x<.45?'creak0':x<.8?'creak1':'bump',(seat?.26:.16)*(.6+R()*.5),{to:this.body,rate:.85+R()*.3,pan:(R()-.5)*1.2,low:seat?5200:0})}}
    if(v>.12)this.rest=0;if(v<.02&&!this.rest){this.rest=1;this.sq=0;this.play('vent1',.2*near,{to:B,rate:1.5,cut:.9})}if(!this.sq&&tr.brake>.15&&v<3.2&&v>.8){this.sq=1;this.play('squeal',.14*near,{to:B,rate:1.12+R()*.1})}if(v>6)this.sq=0}
  // ---- birds. Each one sings from a real spot, most often the top of a tree that is standing there, stays for a few songs and is
  // replaced by another. Which kind it is depends on what grows round that spot, how near the sea is, the season and the hour.
  // how many trees and how many buildings stand round a spot. The birds go by the first, the people by the second
  around(w,x,z){const F=w.flora,B=w.town_?.box,R=110;let t=0,b=0;for(let i=(x-R)/50|0;i<=((x+R)/50|0);i++)for(let j=(z-R)/50|0;j<=((z+R)/50|0);j++)for(const r of F?.near?.get(i*1000+j)||[])if((r[0]-x)**2+(r[2]-z)**2<R*R&&F.kinds[r[4]].name!=='shrub')t++;
    const seen=new Set(),H=[];if(B)for(let i=(x-R)/40|0;i<=((x+R)/40|0);i++)for(let j=(z-R)/40|0;j<=((z+R)/40|0);j++)for(const o of B.get(i*8192+j)||[])if(!seen.has(o)){seen.add(o);if((o[0]-x)**2+(o[1]-z)**2<R*R){b+=clamp(4*o[3]*o[4]/110,.3,6);H.push(o)}}return{t,b,H}}
  habitat(x,z){const w=this.w0,F=w.flora,k=(x/50|0)*1000+(z/50|0),T=[];for(const d of[0,1,-1,1000,-1000])for(const r of F.near?.get(k+d)||[])if((r[0]-x)**2+(r[2]-z)**2<42*42)T.push(r);let c=0,o=0,f=0;for(const r of T){const n=F.kinds[r[4]].name;if(n==='redwood'||n==='fir')c++;else if(n==='fruit')f++;else if(n!=='shrub')o++}
    const sea=this.S.sea,m=sea?Math.hypot(sea[0].x-x,sea[0].z-z):1e4,cx=clamp(x,0,w.X1),cz=clamp(z,0,w.Z1),v=SURF.pool??1e9,home=(w.life?.folk?.hg?.get((x/60|0)*4096+(z/60|0))||0);
    return{T,conifer:clamp(c/9,0,1),oak:clamp(o/7,0,1),fruit:clamp(f/7,0,1),open:clamp(1-(c+o+f)/7,0,1)*clamp(1.4-this.near_.b/20,0,1),shore:clamp(1.25-m/420,0,1),creek:w.s2(w.cd,cx,cz)<45?1:0,wet:Math.max(v<150?1:0,sea&&m>8&&m<160&&w.part.wet?w.part.wet:0),town:clamp(home/3,0,1)*(1-this.near_.city)*clamp(this.near_.b/10,.2,1),city:this.near_.city}}
  singers(dt,w,q,S,pool){const T=this.tm,e=this.ear,R=Math.random,A=this.birds;this.w0=w;const night=SKY.alt<-4,dawn=SKY.h<9?1.6:SKY.h<12?1.1:SKY.alt<12?1.15:.75,n_=this.near_,want=e.up>170?0:night?(n_.t>25||n_.b<8?1:0):Math.round((Math.min(8,n_.t/55)+(S.sea&&S.sea[1]<350?1.6:0)+(n_.b<25?.8:.5))*dawn*(SKY.season===3?.75:SKY.season===0?1.15:1));
    for(let i=A.length-1;i>=0;i--){const b=A[i],far=Math.hypot(b.x-e.x,b.z-e.z);if(b.n<=0||far>210||BIRDS[b.k].night!==undefined&&!!BIRDS[b.k].night!==night){A.splice(i,1);continue}if((b.t-=dt)<0){const B=BIRDS[b.k],c=B.c[R()*B.c.length|0],len=this.B[c]?.len||2;b.n--;b.t=len+B.gap[0]+R()*(B.gap[1]-B.gap[0]);if(B.fly){b.x+=(R()-.5)*30;b.z+=(R()-.5)*30}const p=this.at(c,b.x,b.z,B.v*q*b.v,B.far||150,{y:b.y,rate:b.r});if(p)this.heardLast=[b.k,b.x,b.y,b.z]}}
    if((T.sing=(T.sing??0)-dt)>0||A.length>=want)return;T.sing=.35;
    // look a little ahead when moving, so that birds are met and passed
    const sp=Math.hypot(e.v[0],e.v[2]),g=sp>2&&R()<.65?Math.atan2(e.v[0],e.v[2])+(R()-.5)*1.9:R()*6.283,d=14+R()*R()*110+sp*2,x=e.x+Math.sin(g)*d,z=e.z+Math.cos(g)*d;if(x<5||z<5||x>w.X1-5||z>w.Z1-5)return;
    const H=this.habitat(x,z),L=[];let sum=0;for(const k in BIRDS){const B=BIRDS[k];if(!!B.night!==night||B.on&&!B.on.test(w.part.key)||!B.c.some(c=>this.B[c])||A.filter(b=>b.k===k).length>=(B.max||2))continue;let v=0;for(const h in B.at)v+=B.at[h]*H[h];v*=B.y[SKY.season]*(TREELESS[k]?1:clamp(n_.t/40,0,1));if(v>.02){sum+=v;L.push([k,v])}}
    // where little lives, little sings
    if(!L.length||R()>sum/1.6)return;let u=R()*sum,k=L[0][0];for(const[n,v]of L){if((u-=v)<=0){k=n;break}}const B=BIRDS[k];let p=null;if(B.perch==='tree'||B.perch==='top'){const C=H.T.filter(r=>w.flora.kinds[r[4]].name!=='shrub'||B.low);if(!C.length)return;const r=C[R()*C.length|0],h=w.flora.kinds[r[4]].h*r[3];p=[r[0],r[1]+h*(B.perch==='top'?.94:B.low?.25:.4+R()*.5),r[2]]}else if(B.perch==='eave'){const o=n_.H[R()*n_.H.length|0];if(!o)return;p=[o[0],w.h(o[0],o[1])+5+R()*4,o[1]]}else{const h=w.h(x,z);p=[x,h+(B.perch==='air'?14+R()*22:.6),z];if(B.perch==='air'&&S.sea&&B.at.shore){const a=S.sea[0],f=R()*.8;p[0]+=(a.x-x)*f;p[2]+=(a.z-z)*f}}
    A.push({k,x:p[0],y:p[1],z:p[2],n:2+R()*5|0,t:R()*1.5,v:.8+R()*.4,r:.97+R()*.06})}
  // ---- town life. The more buildings stand round you, the more of it there is: first a screen door, a laugh or children at play here and there,
  // then footsteps and voices, and among city blocks the hum of the street. It wakes in the morning and quiets down in the evening
  people(w,q,amb,S,e,due){const N=this.near_,R=Math.random,h=SKY.h,up=clamp((h-5.6)/2,0,1)*clamp((22.8-h)/3,0,1),day=clamp((h-7)/1,0,1)*clamp((20-h)/1.5,0,1),b=N.b,busy=clamp((b-14)/50,0,1),ci=N.city;this.town=busy*up;
    this.hum('street',.2*q*amb*ci*(.25+.75*up),1,0,this.air);this.hum('crowd',.1*q*amb*clamp((b-32)/60,0,1)*up,.97,0,this.air);this.hum('steps',.09*q*amb*busy*up,1,0,this.air);
    if(!N.H.length||e.up>90)return;const at=(c,v,far,y=1.4,rate=1)=>{const o=N.H[R()*N.H.length|0],s=Math.sin(o[2]),k=Math.cos(o[2]),u=(R()-.5)*8,f=o[4]+1.5,x=o[0]+u*k+f*s,z=o[1]-u*s+f*k;return this.at(c,x,z,v*q,far,{y:w.h(x,z)+y,rate})},p=clamp(b/22,0,1);
    // the wait between two sounds shrinks as the buildings close in
    const gap=(k,a,z,on)=>on>0&&due(k,a/(.12+p*on),z/(.12+p*on));
    if(gap('kids',9,24,day*(ci>.8?.5:1)))at(this.pick('kids',4),.85,130,1.1,.96+R()*.1);
    if(gap('door',11,30,up))at(this.pick('screen',2),.6,80);if(gap('laugh',16,42,up))at(this.pick('laugh',3),.4,75,1.6,.94+R()*.1);if(gap('bike',30,80,day*busy))at(this.pick('bike',2),.22,80,1)}
  // ---- what lives and moves along the line
  nature(tr,tunnel,env){const w=env.world,dt=env.dt,R=Math.random,T=this.tm,e=this.ear,due=(k,a,b)=>{if(T[k]==null){T[k]=R()*a;return false}T[k]-=dt;if(T[k]>0)return false;T[k]=a+R()*(b-a);return true};
    // beside a loud engine the small sounds are lost; a little is kept so that the ride is never without them
    const loud=clamp(tr.v/13,0,1)*clamp(1.2-(this.dist||0)/220,0,1),q=tunnel?0:(1-loud*.62)*(e.seat?.75:1),day=SKY.alt>-3,night=SKY.night,cold=SKY.season===3;
    if(this.W!==w){this.W=w;this.birds=[];this.V=this.V.filter(q=>q.train);this.shore=null;if(w.part.sea!=null){const o=[],{nx,nz,cell:c}=w.d,s=Math.max(1,Math.round(36/c));for(let j=0;j<nz;j+=s)for(let i=0;i<nx;i+=s)if(w.H[j*nx+i]<w.part.sea-.2)o.push([i*c,j*c]);this.shore=o}this.S={};this.bells=(w.sites||[]).filter(q=>q[0]==='church').map(q=>[q[1],q[2]]);if(w.siteAt?.church)this.bells.push(w.siteAt.church)}
    const S=this.S;if((T.look=(T.look??0)-dt)<0){T.look=.4;const near=(A,far,ok)=>{let b=null,m=far*far;for(const a of A||[]){if(ok&&!ok(a))continue;const d=(a.x-e.x)**2+(a.z-e.z)**2+e.up*e.up;if(d<m){m=d;b=a}}return b?[b,Math.sqrt(m)]:null},K=w.life?.kinds||{};
      S.hens=day?near(w.ranch?.flocks,75):null;S.sheep=near(K.sheep?.list,170);S.cow=near([...(K.cow?.list||[]),...(K.calf?.list||[])],230);S.horse=near(K.horse?.list,190);S.gal=near(K.horse?.list,110,a=>(a.gv||0)>4);S.wag=near(w.life?.folk?.streets_?.V,70,a=>!a.car&&a.v>.4);
      S.car=near(w.life?.folk?.streets_?.V,60,a=>a.car&&a.v>.4);{const a=this.around(w,e.x,e.z);a.city=clamp((a.b-30)/60,0,1);this.near_=a}
      const x=clamp(e.x,0,w.X1),z=clamp(e.z,0,w.Z1),c=w.s2(w.cd,x,z);S.brook=c<46?c:null;S.sea=null;if(this.shore?.length){let m=1e12,b=null;for(const o of this.shore){const d=(o[0]-e.x)**2+(o[1]-e.z)**2;if(d<m){m=d;b=o}}m=Math.sqrt(m);if(m<900)S.sea=[{x:b[0],z:b[1]},m]}}
    const H=(n,s,vol,far)=>{const[,p,dop]=s?this.from(s[0].x,s[0].z):[0,0,1];this.hum(n,s?vol*q*(14/(14+s[1]))*clamp((far-s[1])/far*2.5,0,1):0,dop,p,this.air)},amb=1/(1+(e.up/38)**2);
    H('hens',S.hens,.5,75);H('sheep',S.sheep,.55,170);H('wagon',S.wag,.6,70);H('gallop',S.gal,1,110);H('ford',S.car,.3,60);H('hoof',this.near_.b>14?S.wag:null,.42,70);
    this.hum('brook',S.brook!=null?.3*q*amb*clamp(1.1-S.brook/44,0,1):0,1,0,this.air);if(this.shore)this.hum('surf',S.sea?.42*q*clamp(1.05-Math.hypot(S.sea[1],e.up)/900,0,1)**2:0,1,S.sea?this.from(S.sea[0].x,S.sea[0].z)[1]*.6:0,this.air);
    const pool=SURF.pool??1e9;this.hum('frogs',!tunnel&&night>.3&&(SKY.season===0||cold)&&pool<220?.34*q*amb*(1-pool/220):0,1,0,this.air);this.hum('cricket',!tunnel&&!cold&&night>.35?.13*q*amb*night:0,.96,0,this.air);
    if(tunnel){this.birds.length=0;return}
    this.singers(dt,w,q,S,pool);this.people(w,q,amb,S,e,due);
    if(S.hens&&SKY.h<13&&due('rooster',SKY.h<8.5?7:25,SKY.h<8.5?20:70))this.at('rooster0',S.hens[0].x,S.hens[0].z,.8*q,140,{rate:.95+R()*.1});
    if(S.cow&&due('cow',7,24)){const n=S.cow[0];this.at(this.pick('cow',2),n.x,n.z,1.1*q,230,{rate:n.k==='calf'?1.2:.82+R()*.1})}
    if(S.horse&&due('neigh',12,38)){const n=S.horse[0];this.at(this.pick('neigh',2),n.x,n.z,.8*q,190,{rate:.93+R()*.12})}
    // a church strikes the hour when the clock is running
    const h=SKY.h|0;if(this.hr!=null&&this.hr!==h&&h===(this.hr+1)%24&&h>6&&h<21){let b=null,m=1200;for(const c of this.bells){const d=Math.hypot(c[0]-e.x,c[1]-e.z);if(d<m){m=d;b=c}}if(b)for(let i=0;i<(h+11)%12+1;i++)this.at('church0',b[0],b[1],2.4*q,1200,{wait:i*2.1,echo:.4})}this.hr=h}
}
SL.fn(Sound.prototype.start,function*(){if(this.c){this.c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.c=new A();
    this.out=c.createGain();this.out.gain.value=this.on?.8:0;const k=c.createDynamicsCompressor();k.threshold.value=-16;k.ratio.value=5;k.attack.value=.004;k.release.value=.18;this.out.connect(k);k.connect(c.destination);
    const b=this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++){if(SL.due())yield;d[i]=Math.random()*2-1;}
    // an echo for the canyon walls and, stronger, for the tunnels
    const e=c.createBuffer(2,c.sampleRate*2.2,c.sampleRate);for(let h=0;h<2;h++){if(SL.due())yield;{const q=e.getChannelData(h);let y=0;for(let i=0;i<q.length;i++){if(SL.due())yield;{const t=i/c.sampleRate;y+=(Math.random()*2-1-y)*(.5-.17*t);q[i]=y*Math.exp(-t*2.6)*(t<.03?t/.03:1)}}}}
    this.echo=c.createGain();this.echo.gain.value=.5;const cv=c.createConvolver();cv.buffer=e;this.echo.connect(cv);cv.connect(this.out);
    // everything the train makes comes from where the train is
    this.train=c.createGain();this.tpan=c.createStereoPanner?c.createStereoPanner():c.createGain();this.tlow=c.createBiquadFilter();this.tlow.type='lowpass';this.tlow.frequency.value=16000;this.train.connect(this.tlow);this.tlow.connect(this.tpan);this.tpan.connect(this.out);this.tsend=c.createGain();this.tsend.gain.value=.12;this.tlow.connect(this.tsend);this.tsend.connect(this.echo);
    // a tunnel's own echo: close walls, so it starts at once, is short and loses its high notes first. Joined up at the first tunnel, so it costs nothing before
    const u=c.createBuffer(2,c.sampleRate*1.5|0,c.sampleRate);for(let h=0;h<2;h++){if(SL.due())yield;{const q=u.getChannelData(h);let y=0;for(let i=0;i<q.length;i++){if(SL.due())yield;{const t=i/c.sampleRate;y+=(Math.random()*2-1-y)*(.1+.45*Math.exp(-t*5));q[i]=y*Math.exp(-t*4.9)}}for(const[a,g]of[[.007,1],[.0135,-.8],[.021,.62],[.029,-.48],[.041,.36]]){if(SL.due())yield;q[(a*(1+h*.09))*c.sampleRate|0]+=g*.9}}}
    this.bore=c.createConvolver();this.bore.buffer=u;this.bore.connect(this.out);
    // the wheels and the car round you (body), and everything out in the open air (air), which stays behind at the mouth
    const road=()=>{const g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=20000;g.connect(f);f.connect(this.out);return[g,f]};[this.body,this.blow]=road();[this.air,this.alow]=road();
    this.bsend=c.createGain();this.bsend.gain.value=0;this.blow.connect(this.bsend);this.usend=c.createGain();this.usend.gain.value=0;this.tlow.connect(this.usend);this.bored=0;this.deep=this.hid=this.seat_=undefined;
    this.rumble=this.loop(140,'lowpass',this.body);this.wind=this.loop(520,'bandpass',this.air);this.hiss=this.loop(3800,'highpass',this.body);this.phase=0;this.joint=0;if(SL.due())yield;this.load()});
