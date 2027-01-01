// On foot beside the train: a small card that always offers a way back aboard, and two joysticks: Walk on the left, Turn on the right.
'use strict';
class OnFoot{
  constructor(st,keys){this.st=st;this.keys=keys;this.last='seat';this.free=0;this.due=null;const $=this.$=i=>document.getElementById(i);
    const css=document.createElement('style');css.textContent=`
#back{position:fixed;left:14px;top:118px;width:min(330px,calc(100vw - 28px));background:var(--p);border:1.5px solid var(--line);border-radius:8px;padding:11px 14px 13px;font-size:16px;display:none}.on #back:not([hidden]){display:block}#back>b{font-size:20px;line-height:1.2;display:block}#back p{margin:3px 0 0;color:var(--soft)}#back .g{margin-top:10px}.bare #back{display:none!important}
.sm #back{left:max(8px,env(safe-area-inset-left));top:calc(max(8px,env(safe-area-inset-top)) + 52px);padding:8px 11px 9px;font-size:14px;width:min(300px,calc(100vw - 150px))}.sm #back>b{font-size:17px}.sm #back button{padding:5px 9px;font-size:14px}.sm:has(#back:not([hidden])) #mapbox{display:none}
@media(min-width:761px) and (max-width:1240px) and (min-height:561px){#back{top:150px}}
:is(#walk,#turn){position:fixed;width:148px;height:148px;left:22px;bottom:max(calc(var(--low,190px) + 14px),24vh);border-radius:50%;background:#17332ab8;border:2px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab;opacity:.92}:is(#walk,#turn).held{cursor:grabbing;border-color:var(--gold)}#turn{left:auto;right:calc(22px + var(--beside,0px))}
.knob{position:absolute;left:50%;top:50%;width:46%;height:46%;margin:-23%;border-radius:50%;background:#2c5a4a;border:2px solid var(--soft);box-shadow:0 3px 8px #0007;pointer-events:none;display:flex;align-items:center;justify-content:center;font:700 19px/1 "Zilla Slab",Georgia,serif;color:var(--ink)}.fast .knob{background:var(--gold);color:#1c2a20}
.sm :is(#walk,#turn){width:122px;height:122px;opacity:.82}.sm #turn{left:auto;right:max(12px,env(safe-area-inset-right))}.sm .knob{font-size:16px}.sm:not(:has(#walk[hidden])):not(:has(#panel.shut)) #tip{bottom:calc(282px + env(safe-area-inset-bottom))}.sm:not(:has(#walk[hidden])):has(#panel.shut) #tip{bottom:calc(182px + env(safe-area-inset-bottom))}
@media(max-height:480px){.sm :is(#walk,#turn){width:112px;height:112px}.sm:not(:has(#walk[hidden])) :is(#trip,#back){left:calc(max(12px,env(safe-area-inset-left)) + 122px);width:min(270px,34vw)}.sm:not(:has(#walk[hidden])) #tip{bottom:84px!important;max-width:calc(100vw - 300px)}}`;document.head.append(css);
    const c=this.box=document.createElement('div');c.id='back';c.hidden=true;c.setAttribute('role','status');$('trip').after(c);this.eyes={x:0,y:0};{const K=keys,a=this.stick('walk',(x,y,f)=>{K.jx=x;K.jy=y;K.jh=f}),b=this.stick('turn',(x,y)=>{this.eyes.x=x;this.eyes.y=y});this.off=()=>{a();b()}}
    // the joysticks stand on whatever is rolled out at the bottom of the window, and Turn steps aside for a map that reaches down that far
    const low=()=>{let y=innerHeight;for(const i of['panel','eng']){const q=$(i).getBoundingClientRect();if(q.height)y=Math.min(y,q.top)}const S=document.body.style,m=$('mapbox').getBoundingClientRect();S.setProperty('--low',Math.round(innerHeight-y)+'px');S.setProperty('--beside',m.height&&m.bottom>innerHeight-Math.max(innerHeight-y+14,innerHeight*.24)-156?Math.round(innerWidth-m.left-10)+'px':'0px')};if(window.ResizeObserver){const o=new ResizeObserver(low);o.observe($('panel'));o.observe($('eng'));o.observe($('mapbox'))}addEventListener('resize',low);
    addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='e'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||st.busy||!st.run||st.cut&&!this.on||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))return;this.key()})}
  // ---- a joystick: tell(x,y,fast) gets how far it is pushed, right and up, from -1 to 1; fast: past the rim
  stick(id0,tell){const s=this.$(id0),kn=s.querySelector('.knob');let id=null;
    const put=(x,y,fast)=>{tell(x,y,fast?1:0);s.classList.toggle('fast',!!fast);const r=s.clientWidth*.27;kn.style.transform=x||y?`translate(${x*r}px,${-y*r}px)`:''},
      move=e=>{const q=s.getBoundingClientRect(),R=q.width/2,dx=(e.clientX-q.left-R)/R,dy=(q.top+R-e.clientY)/R,d=Math.hypot(dx,dy);if(d<.14)return put(0,0);const m=Math.min(1,(d-.14)/.5);put(dx/d*m,dy/d*m,d>1.3)},
      off=()=>{id=null;s.classList.remove('held');put(0,0)};
    s.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{s.setPointerCapture(id)}catch(x){}s.classList.add('held');move(e);e.preventDefault()});s.addEventListener('pointermove',e=>{if(e.pointerId===id)move(e)});
    for(const t of['pointerup','pointercancel','lostpointercapture'])s.addEventListener(t,e=>{if(e.pointerId===id)off()});s.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',off);return off}
  // turning and looking up and down, a little push for a slow turn; called for every picture
  look(dt){const st=this.st,{x,y}=this.eyes;if(!x&&!y||st.view==='bird'||st.cut)return;st.yaw+=x*Math.abs(x)*2*dt;st.pitch=clamp(st.pitch+y*Math.abs(y)*1.3*dt,-1.1,1.1)}
  // ---- where the train is, seen from where you stand
  near(){const f=this.st.foot;let b=1e9;for(const c of this.st.train.cars||[]){const p=c.m.position;b=Math.min(b,Math.hypot(p.x-f.x,p.z-f.z)-c.len/2)}return Math.max(0,b)}
  get here(){return this.st.train.v<.3&&this.near()<70}
  // standing at a stop with the autopilot, not just held up on the way
  get halted(){return this.st.auto&&this.st.wait>.05}
  // does the train stay at this stop for you?
  hold(){const st=this.st;if(st.away)return false;if(this.on)return true;return st.view==='foot'&&!st.cut&&!this.free&&(!!this.due||this.near()<150)}
  // it would run on into the next landscape without you: it waits down the line instead
  stay(){if(this.st.view!=='foot'||this.on)return false;this.parked=1;this.st.hold();return true}
  // the stop nearest to you
  stop(){const st=this.st,g=st.footAt();let b=1e9,o=null;for(const q of st.stops){const d=Math.abs(q.s-g);if(d<b){b=d;o=q}}return[o,b]}
  // called whenever the view changes
  view(v){const st=this.st,T=st.trip;this.$('turn').hidden=this.$('walk').hidden;if(v!=='foot'){if(v!=='bird')this.last=v;this.free=0;this.due=null;this.go();if(!this.on)this.off()}if(T&&/^(board|ride|done)$/.test(T.state)&&!T.last_&&st.plan)st.plan.card();this.key_=null;this.show()}
  // a train that was made to stand is let go again once nobody waits on foot
  go(){const st=this.st;if(!st.still)return;if(this.parked){this.parked=0;st.still=0;st.wait=0;st.train.v=8}else if(!st.trip?.state){st.still=0;st.wait=clamp(st.wait||0,4,6)}}
  async aboard(){const st=this.st,Y=st.you;if(this.on){Y?.now?.skip();return}if(st.busy||st.cut||st.view!=='foot')return;const v=this.last;this.on=1;
    try{if(this.here&&!this.parked&&Y){try{const p=Y.board(Y.here());this.show();await p}catch(e){console.error(e)}}
      await st.fade(()=>{Y?.clear();st.setView(v)})}finally{this.on=0;this.off()}this.key_=null;this.show()}
  // bring a train in at the nearest stop, where it waits
  async hail(){const st=this.st;if(st.busy||this.on)return;const[q,d]=this.stop(),D=st.line.boat?(q===st.places.find(p=>p.line===st.line)?-1:1):st.train.dir;if(!q)return;const g=q===st.places[0]&&D>0?112:st.halts(q,D);this.free=0;this.parked=0;this.due=q;
    await st.fade(async()=>{if(d>120)await new Promise(r=>st.jump(g,r,D));await st.approach(g,D);st.setAuto(true);st.next=q.i;st.wait=0});this.due=st.view==='foot'?q:null;this.key_=null;this.show()}
  key(){const st=this.st;if(this.on)return void this.aboard();if(st.view==='foot'){const b=[...document.querySelectorAll('#trip:not([hidden]) .gold,#back:not([hidden]) .gold')].find(b=>b.offsetParent!==null||b.getClientRects().length);b?.click();return}
    if(st.train.v<.5)st.setView('foot');else{const t=this.$('tip');t.textContent='Wait until the train stops, then press E to get off.';t.classList.remove('off');clearTimeout(st.tt);st.tt=setTimeout(()=>t.classList.add('off'),4000)}}
  // one line on where the train is
  say(){const st=this.st,t=st.train,q=this.due||st.cur(),n=this.near(),name=plainStop(q.name),far=n<800?Math.max(50,Math.round(n*3.2808/50)*50)+' feet':(n/1609.344).toFixed(1)+' miles';
    if(this.here)return st.still||this.halted&&!this.free?'It waits for you.':'It is standing right here.';
    if(this.due)return`It stops at ${name} and waits for you. Now ${far} away.`;return t.v<.3?`It is standing ${far} away.`:`It is ${far} away, on its way to ${name}.`}
  // the card itself, for riders without a planned trip (a trip has a card of its own); called with the numbers on the panel
  show(){const st=this.st,c=this.box,T=st.trip?.state,on=st.run&&st.view==='foot'&&!T&&(!st.cut||!!this.on)&&this.$('trip').hidden;if(st.view!=='foot')return void(c.hidden=true);if(this.due&&this.here&&this.halted)this.due=null;c.hidden=!on;if(!on)return;
    if(this.on){if(this.key_!=='on'){this.key_='on';c.textContent='';const b=document.createElement('b'),g=document.createElement('div'),k=document.createElement('button');b.textContent='Getting aboard';g.className='g';k.className='gold';k.textContent='Skip the walk';k.onclick=()=>this.aboard();g.append(k);c.append(b,g)}return}
    const w=st.line.boat?'ferry':st.line.cable?'cable car':st.line.electric?'trolley':'train',s=this.here?'here':this.due?'due':'gone',can=s==='here'&&!this.free&&!st.still&&this.halted,q=s==='gone'?this.stop()[0]:null,k=[s,can,w,q?.name].join();
    if(k!==this.key_){this.key_=k;c.textContent='';const el=(t,x,p,l)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(l)e.className=l;p.append(e);return e};el('b',{here:`Your ${w} is here`,due:`A ${w} is coming in`,gone:`Your ${w} has gone on`}[s],c);this.p=el('p','',c);const g=el('div',null,c,'g');
      el('button',s==='here'?'Get aboard':s==='due'?'Get on it now':`Get back on the ${w}`,g,'gold').onclick=()=>this.aboard();if(s==='gone'&&q)el('button',`Bring one to ${plainStop(q.name)}`,g).onclick=()=>this.hail();if(can)el('button','Let it leave',g).onclick=()=>{this.free=1;this.key_=null;st.wait=Math.min(st.wait,3);this.show()}}
    const t=this.say();if(this.p.textContent!==t)this.p.textContent=t}
}
