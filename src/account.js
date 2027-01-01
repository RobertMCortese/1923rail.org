// The album and My scenes, saved to the rider's account (account.php). Loads after album.js and wraps it; without an account everything works as before, in this browser alone.
// ride-account in this browser remembers which photos and reels are saved: {in, s: {"photo:ID": {v: version on the server, f: how it looked then}}}. What is not in that list is only here.
'use strict';
const ACCOUNT={KEY:'ride-account',me:null,at:0,busy:null,quiet:0,
  mem(){let m=null;try{m=JSON.parse(localStorage.getItem(this.KEY))}catch(e){}return m&&typeof m==='object'&&m.s&&typeof m.s==='object'?m:{in:0,s:{}}},
  keep(m){try{localStorage.setItem(this.KEY,JSON.stringify(m))}catch(e){}},
  print(o){const t=JSON.stringify(o);let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a,33)^c;b=Math.imul(b,31)+c|0}return(a>>>0).toString(36)+(b>>>0).toString(36)+t.length.toString(36)},
  async call(todo,body){const r=await fetch('account.php?do='+todo,body?{method:'POST',headers:{'content-type':'application/json','x-rail':'1'},body:JSON.stringify(body)}:{cache:'no-store'});let j=null;try{j=await r.json()}catch(e){}if(r.status===401){const m=this.mem();m.in=0;this.keep(m);this.me={ready:true,in:false}}return{ok:r.ok,code:r.status,j}},
  // whether accounts are open here, and whether this rider is signed in
  async who(fresh){if(window.top!==window)return this.me={ready:false,in:false};if(!fresh&&this.me&&Date.now()-this.at<3e5)return this.me;try{const r=await this.call('me');this.me=r.ok&&r.j?.ready?{ready:true,in:!!r.j.in}:{ready:false,in:false}}catch(e){this.me={ready:false,in:false,off:true}}this.at=Date.now();if(this.me.ready){const m=this.mem();m.in=+this.me.in;this.keep(m)}return this.me},
  kinds:{
    photo:{max:100,all:st=>st.album.all(),put:(st,A)=>st.album.save(A),out:e=>({kind:'photo',id:e.id,at:e.at,code:e.code,words:e.words,place:e.place,when:e.when}),into:(i,old)=>({id:i.id,at:i.at,code:i.code,words:i.words,place:i.place,when:i.when,pic:old?.pic||''}),fixed:()=>false},
    reel:{max:50,all:st=>st.reel.shelf(),put:(st,A)=>{st.reel.store(A);return true},out:e=>({kind:'reel',id:e.id,at:e.at,scene:JSON.stringify(e.scene)}),into:i=>{let s=null;try{s=JSON.parse(i.scene)}catch(e){}return s&&typeof s==='object'?{id:i.id,at:i.at,scene:s}:null},fixed:(st,id)=>st.reel.on&&st.reel.id===id}},
  // brings this browser and the account together. Nothing that is only here goes up by itself
  async sync(st,kind){const r=await this.call('items');if(!r.ok||!Array.isArray(r.j?.items))return false;const K=this.kinds[kind],m=this.mem(),S=r.j.items.filter(i=>i&&i.kind===kind&&typeof i.id==='string'),A=K.all(st),up=[],B=[];
    for(const i of S){const k=kind+':'+i.id,l=A.find(e=>e.id===i.id),had=m.s[k],f=l&&this.print(K.out(l));if(l&&K.fixed(st,i.id))continue;
      if(l&&(had?had.f!==f:f!==this.print(K.out(K.into(i)||l))))up.push(l);else if(!l||!had||had.v!==i.v){const e=K.into(i,l);if(!e)continue;if(l)A[A.indexOf(l)]=e;else B.push(e);m.s[k]={v:i.v,f:this.print(K.out(e))}}}
    const on=new Set(S.map(i=>i.id)),C=A.filter(e=>{const k=kind+':'+e.id,had=m.s[k];if(on.has(e.id)||!had)return true;delete m.s[k];return K.fixed(st,e.id)||had.f!==this.print(K.out(e))}).concat(B).sort((a,b)=>b.at-a.at);
    for(const k in m.s)if(k.startsWith(kind+':')&&!on.has(k.slice(kind.length+1)))delete m.s[k];
    this.quiet++;try{K.put(st,C)}finally{this.quiet--}this.keep(m);if(up.length)await this.send(st,kind,up);return true},
  async send(st,kind,A){const K=this.kinds[kind];let n=0;for(let i=0;i<A.length;){const part=[];let size=0;while(i<A.length&&part.length<50){const o=K.out(A[i]),z=new Blob([JSON.stringify(o)]).size;if(part.length&&size+z>3e5)break;part.push(o);size+=z;i++}
      const r=await this.call('save',{items:part});if(!r.ok)return r.code===409?`Your account holds ${r.j?.max||K.max} ${kind==='photo'?'photos':'reels'}. Delete some to make room.`:r.code===401?'Kept in this browser only, because you are signed out. Sign in again in My album.':'Your account could not be reached. It is still kept in this browser.';
      const m=this.mem();for(const s of r.j.saved){const o=part.find(o=>o.id===s.id);m.s[kind+':'+s.id]={v:s.v,f:this.print(o)};n++}this.keep(m)}return n},
  only(st,kind){const m=this.mem();return this.kinds[kind].all(st).filter(e=>!m.s[kind+':'+e.id])},
  // signing out takes what is saved in the account off this browser; what is only here stays. Says what went wrong, or nothing
  async leave(st){clearTimeout(this.t);try{await this.flush(st,()=>{});const r=await this.call('out',{});if(!r.ok&&r.code!==401)throw 0}catch(e){return'You are still signed in, because your account could not be reached. Try again in a moment.'}
    this.quiet++;try{for(const kind of['photo','reel']){const K=this.kinds[kind],o=new Set(this.only(st,kind).map(e=>e.id));K.put(st,K.all(st).filter(e=>o.has(e.id)||K.fixed(st,e.id)))}}finally{this.quiet--}
    this.keep({in:0,s:{}});this.me={ready:true,in:false};this.at=Date.now();return''},
  // what was changed in this browser goes to the account a moment later
  noted(st,kind,was,now,tell){if(this.quiet)return;const m=this.mem();if(!m.in)return;const K=this.kinds[kind],ids=new Set(now.map(e=>e.id)),old=new Set(was.map(e=>e.id)),go=this.go_??=new Map();
    for(const e of was){const k=kind+':'+e.id;if(!ids.has(e.id)&&m.s[k]){delete m.s[k];this.keep(m);go.delete(k);this.call('drop',{kind,id:e.id}).then(r=>{if(!r.ok)throw 0}).catch(()=>tell('It could not be deleted from your account just now. It comes back when you open this again.'))}}
    for(const e of now){const k=kind+':'+e.id;if(m.s[k]?m.s[k].f!==this.print(K.out(e)):!old.has(e.id)&&!/^(sh|ai)-/.test(e.id))go.set(k,kind)}
    if(!go.size)return;clearTimeout(this.t);this.t=setTimeout(()=>this.flush(st,tell),kind==='photo'?300:2500)},
  async flush(st,tell){const go=this.go_;if(!go?.size)return;const J=[...go];go.clear();for(const kind of['photo','reel']){const ids=new Set(J.filter(j=>j[1]===kind).map(j=>j[0].slice(kind.length+1))),A=ids.size?this.kinds[kind].all(st).filter(e=>ids.has(e.id)):[];if(!A.length)continue;let r;try{r=await this.send(st,kind,A)}catch(e){r='Your account could not be reached. It is still kept in this browser.'}if(typeof r==='string')tell(r)}},
  // the line about the account, above the photos and above the scenes
  bar(st,kind,say,again){const el=st.album.el,b=el('div',null,{className:'acct'}),me=this.me;if(!me?.ready)return b;const open=t=>{const k=el('button',t);k.onclick=()=>{this.away=1;window.open('account.html','_blank','noopener')};return k};
    if(!me.in){b.append(el('p','Sign in to keep your photos and reels safe and open them on any device.'),open('Sign in'));return b}
    const A=this.only(st,kind),w=kind==='photo'?['photo','photos']:['reel','reels'];b.append(el('p','You are signed in. New '+w[1]+' are saved to your account, and only you can see them.'));
    if(A.length){const k=el('button',`Save ${A.length} ${w[+(A.length>1)]} from this browser`,{className:'gold'});k.onclick=async()=>{k.disabled=true;let r;try{r=await this.send(st,kind,A)}catch(e){r='Your account could not be reached. Try again in a moment.'}again();say(typeof r==='string'?r:r===1?'Saved to your account.':`${r} ${w[1]} saved to your account.`)};b.append(k)}
    const x=el('button','Sign out');x.onclick=async()=>{x.disabled=true;const r=await this.leave(st);again();say(r||'You are signed out. What you saved stays in your account.')};b.append(open('My account'),x);return b}
};
{const P=Album.prototype,show=P.show,fill=P.fill,save=P.save,cap=P.caption,D=Director.prototype,store=D.store,scenes=D.scenes;
document.head.append(Object.assign(document.createElement('style'),{textContent:'.acct{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}.acct:empty{display:none}.acct p{margin:0!important;flex:1 1 260px;font-size:16px}.acct button{min-height:38px;font-size:15px;padding:4px 12px}'}));
P.save=function(A){const was=ACCOUNT.quiet?[]:this.all(),ok=save.call(this,A);if(ok)ACCOUNT.noted(this.st,'photo',was,this.all(),t=>this.box.hidden?this.tip(t):this.say_.textContent=t);return ok};
P.fill=function(){fill.call(this);const s=this,me=ACCOUNT.me;this.acct?.remove();this.acct=ACCOUNT.bar(this.st,'photo',t=>{s.say_.textContent=t},()=>s.fill());this.say_.after(this.acct);this.foot??=this.box.lastChild;this.foot.textContent=me?.in?'The small pictures stay in this browser. On another device a photo gets its picture when you open it.':'Your album is kept in this browser, on this device only. It is gone if you clear the browser’s data.';
  if(me?.in){const only=new Set(ACCOUNT.only(this.st,'photo').map(e=>e.id));this.all().forEach((e,i)=>{const p=this.list.children[i]?.querySelector('p');if(p&&only.has(e.id))p.append('. Only in this browser.')})}};
P.fresh=async function(force){const t=this.seq=(this.seq||0)+1;const me=await ACCOUNT.who(force);if(me.in)try{await ACCOUNT.flush(this.st,()=>{});await ACCOUNT.sync(this.st,'photo')}catch(e){}if(t===this.seq&&!this.box.hidden&&!this.box.contains(document.activeElement?.closest?.('input')))this.fill()};
P.show=function(o){show.call(this,o);if(o&&!this.box.hidden)this.fresh()};
// a photo from another device gets its small picture when it is opened here
P.caption=function(...a){cap.apply(this,a);const o=this.open_;if(!o?.id||o.pic)return;setTimeout(async()=>{if(this.open_!==o||this.st.busy)return;let pic='';try{this.bare=1;const p=this.st.photo.snap();this.bare=0;pic=await this.small(p)}catch(e){this.bare=0;return}const A=this.all(),e=A.find(e=>e.id===o.id);if(e){e.pic=pic;ACCOUNT.quiet++;try{this.save(A)}finally{ACCOUNT.quiet--}}},1200)};
D.store=function(A){const was=ACCOUNT.quiet?[]:this.shelf().map(e=>({id:e.id}));store.call(this,A);ACCOUNT.noted(this.st,'reel',was,this.shelf(),t=>this.say(t,7000))};
D.scenes=function(...a){scenes.apply(this,a);const s=this,draw=()=>{s.acct?.remove();s.acct=ACCOUNT.bar(s.st,'reel',t=>{s.$('dsbad').textContent=t},()=>s.scenes());s.$('dsbad').before(s.acct)};draw();if(this.acAt&&Date.now()-this.acAt<4000)return;this.acAt=Date.now();
  (async()=>{const me=await ACCOUNT.who();if(me.in)try{await ACCOUNT.flush(s.st,()=>{});await ACCOUNT.sync(s.st,'reel')}catch(e){}if(!s.$('dsc').hidden&&me.ready)s.scenes()})()};
// back from the sign-in page in the other tab
document.addEventListener('visibilitychange',()=>{const st=window.ride;if(document.hidden||!ACCOUNT.away||!st?.album)return;ACCOUNT.away=0;ACCOUNT.at=0;if(!st.album.box.hidden)st.album.fresh(true);else if(st.reel?.on&&!st.reel.$('dsc').hidden){st.reel.acAt=0;st.reel.scenes()}});
// ride.html#album opens the album
const go=async()=>{if(location.hash!=='#album')return;const $=i=>document.getElementById(i);while(!(window.ride?.album&&window.ride.ready&&!$('go').disabled))await new Promise(r=>setTimeout(r,150));history.replaceState(null,'',location.pathname+location.search);const st=window.ride;if(!$('plan').hidden)st.closePlan();if(!st.run)st.begin('bird');st.album.show(true)};addEventListener('hashchange',go);go()}
