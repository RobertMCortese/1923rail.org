// The line at the bottom works like the bar under a film: click it or drag along it, and the train is there. On a planned trip the
// clock goes along, to the minute this train was at that place in 1923; riding freely the clock is left as it is, as with the stations' names.
'use strict';
{
// ---- on a planned trip: the part of the line this train covers
Object.assign(Trip.prototype,{
  // the ride under way, or the one just finished: its stops, where the engine stands for each, and the metres between them
  track:SL.fn({track(){const s=this.state,on=s==='ride'||s==='board',i=on?this.i:s==='change'||s==='done'?this.i-1:-1,l=this.plan?.legs[i],S=this.S;if(!l||l.walk||!S||S.length<2||S[0].name!==l.from||S.some(o=>o.q.line!==this.st.line))return null;
    const G=S.map(o=>this.goal(o.q,l.dir)),X=[0];for(let j=1;j<G.length;j++){let d=(G[j]-G[j-1])*l.dir;if(d<0&&S[0].q.line.loop)d+=this.st.END;X.push(X[j-1]+d)}return{i,D:l.dir,S,G,X}}}.track,function*(){const s=this.state,on=s==='ride'||s==='board',i=on?this.i:s==='change'||s==='done'?this.i-1:-1,l=this.plan?.legs[i],S=this.S;if(!l||l.walk||!S||S.length<2||S[0].name!==l.from||S.some(o=>o.q.line!==this.st.line))return null;
    const G=S.map(o=>this.goal(o.q,l.dir)),X=[0];for(let j=1;j<G.length;j++){if(SL.due())yield;{let d=(G[j]-G[j-1])*l.dir;if(d<0&&S[0].q.line.loop)d+=this.st.END;X.push(X[j-1]+d)}}return{i,D:l.dir,S,G,X}}),
  // to the stop with this number, or to a place on the way to it
  seek(K,j,g,t){if(K.i!==this.i||!/ride|board/.test(this.state)){this.i=K.i;this.S=K.S}this.auto=0;this.k=j;this.stop=K.S[j];this.st.wh=null;const st=this.st;
    if(st.view==='foot')st.setView(this.view&&this.view!=='foot'?this.view:'seat');
    return new Promise(r=>{this.state=j?'ride':'board';st.jump(g??K.G[j],()=>{this.now=t;if(g==null&&j)st.wait=this.arrive();else if(g==null){this.now=t-.6;st.wait=6}else st.scrub.roll();this.ui.card();r()},K.D)})}});

window.Scrub=class{
  constructor(st){const $=i=>document.getElementById(i);this.st=st;this.$=$;const s=document.createElement('style');
    s.textContent=`#strip{touch-action:none;cursor:pointer}#seek{position:fixed;z-index:5;left:0;top:0;pointer-events:none}#seek i{position:absolute;left:-2px;width:4px;height:26px;border-radius:2px;background:var(--gold)}#seek span{position:absolute;bottom:0;left:0;white-space:nowrap;background:#0f251e;border:1.5px solid var(--gold);border-radius:6px;padding:4px 11px;font-size:15px;line-height:1.3;color:var(--ink)}#seek b{color:var(--gold)}#seek.off span{border-color:var(--line)}.bare #seek{display:none}`;document.head.append(s);
    const e=this.el=document.createElement('div');e.id='seek';e.hidden=true;e.setAttribute('aria-hidden','true');this.mark=document.createElement('i');this.lab=document.createElement('span');e.append(this.mark,this.lab);document.body.append(e);
    this.bar($('strip'),0);this.bar($('ahead'),1);addEventListener('keydown',e=>{if(e.key==='Escape'&&this.d){this.drop();e.stopImmediatePropagation()}},true)}
  get free(){const st=this.st;return st.run&&!st.busy&&!st.cut&&!st.away&&!st.foots?.on&&!st.reel?.on&&!this.going}
  drop(){this.d=null;this.el.hidden=true}
  // metres along the line under the pointer
  under(c,x){const st=this.st,r=c.getBoundingClientRect();x=clamp(x-r.left,0,r.width);if(c.id==='strip'){const l=st.leg();return{g:l[1]+x/r.width*(l[2]-l[1]),m:(l[2]-l[1])/r.width}}
    let g=st.at()+(x-r.width*.2)/st.small.k*st.train.dir;if(st.line.loop)g=(g%st.END+st.END)%st.END;return{g,m:1/st.small.k}}
  // where that would put the train: at a stop when it is within a few pixels (fewer for the small flag stops), else between two of them
  aim({g,m}){const st=this.st,T=st.trip,K=T?.track(),END=st.END,loop=st.line.loop,near=9*m;
    if(T&&!K&&T.state!=='done')return null;
    if(K){const n=K.X.length-1,all=K.X[n];let d=(g-K.G[0])*K.D;if(loop){d=(d%END+END)%END;if(d>all)d=d-all<END-d?all:0}d=clamp(d,0,all);let j=0,b=1e9;K.X.forEach((x,i)=>{const e=Math.abs(x-d);if(e<b){b=e;j=i}});
      if(b<=near)return{K,j,t:K.S[j].t,name:K.S[j].name};j=K.X.findIndex(x=>x>d);const u=(d-K.X[j-1])/(K.X[j]-K.X[j-1]);let p=K.G[j-1]+(d-K.X[j-1])*K.D;if(loop){if(p>END)p-=END;else if(K.D<0&&p<320)p+=END}
      return{K,j,g:p,t:K.S[j-1].t+(K.S[j].t-K.S[j-1].t)*u,a:K.S[j-1].name,b:K.S[j].name}}
    const D=st.train.dir,P=st.places.filter(q=>q.line===st.line),H=P.map(q=>q===st.places[0]&&D>0?112:st.halts(q,D));g=clamp(g,H[0],H[H.length-1]);let q=null,b=near;P.forEach((p,i)=>{const e=Math.abs(H[i]-g)*(p.flag?2.2:1);if(e<=b){b=e;q=p}});if(q)return{q,name:q.name};
    const i=H.findIndex(h=>h>g),d=(g-st.at())*D;if(loop&&D<0&&g<320)g+=END;return{g,a:P[i-1].name,b:P[i].name,d}}
  show(c,x){const u=this.under(c,x),o=this.free||this.d?this.aim(u):null,r=c.getBoundingClientRect(),e=this.el,b=document.createElement('b'),L=this.lab,far=v=>(Math.abs(v)/1609.344).toFixed(1)+' mi '+(v<0?'back':'ahead');x=clamp(x,r.left,r.right);
    L.textContent='';if(!o)L.append('You can jump along the line once you are on the train.');else if(o.name){b.textContent=plainStop(o.name);L.append(b,o.t!=null?', '+clockOf(o.t,false):'')}else{b.textContent=o.t!=null?clockOf(o.t,false):far(o.d);L.append(b,`, between ${plainStop(o.a)} and ${plainStop(o.b)}`)}
    e.classList.toggle('off',!this.d);e.hidden=false;const strip=c.id==='strip',w=L.offsetWidth;e.style.transform=`translate(${x}px,${r.top-(strip?36:8)}px)`;this.mark.style.top=strip?'36px':'8px';L.style.transform=`translateX(${clamp(-w/2,8-x,innerWidth-8-w-x)}px)`;return o}
  // still moving, at the speed trains made here, and able to stop for what comes next
  roll(){const st=this.st,t=st.train,L=st.world.line;st.wait=0;t.v=Math.min(PACE.speed?.(st.at(),a=>L.curve(t.s+t.dir*a),t.length||75,t.dir)*.9||6,Math.sqrt(.6*Math.max(0,st.gap(st.cur())-1)));st.hud()}
  async go(o){const st=this.st;if(!o||!this.free)return;this.going=1;try{await st.fade(async()=>{if(st.busy||st.cut)return;if(o.K)return st.trip?.seek(o.K,o.j,o.g,o.t);if(st.trip)st.trip.end();
      if(st.view==='foot')st.setView(st.foots?.last||'seat');if(o.q)return st.board(o.q);await new Promise(r=>st.jump(o.g,()=>{st.findNext();this.roll();r()}))})}finally{this.going=0}st.hud()}
  bar(c,small){const line=e=>{const y=e.clientY-c.getBoundingClientRect().top;return small||y>-4&&y<23},end=e=>{const d=this.d;if(!d||e.pointerId!==d.id)return;const x=e.clientX,ok=e.type==='pointerup'&&(d.on||d.line&&!small);this.did=e.timeStamp;if(!d.on&&small)this.did=0;const o=ok?this.show(c,x):null;this.drop();if(ok){this.eat=performance.now();this.go(o)}};
    c.addEventListener('pointerdown',e=>{if(e.button||this.d||!this.free||!this.st.small)return;this.d={id:e.pointerId,x:e.clientX,line:line(e),on:0};if(this.d.line&&!small){c.setPointerCapture(e.pointerId);this.show(c,e.clientX)}});
    c.addEventListener('pointermove',e=>{const d=this.d;if(d){if(e.pointerId!==d.id)return;if(!e.buttons)return this.drop();if(!d.on){if(Math.abs(e.clientX-d.x)<(e.pointerType==='touch'?9:4))return;d.on=1;c.setPointerCapture(e.pointerId)}this.show(c,e.clientX)}
      else if(e.pointerType==='mouse'&&!small&&!e.buttons){if(line(e)&&this.free)this.show(c,e.clientX);else this.el.hidden=true}});
    c.addEventListener('pointerleave',()=>{if(!this.d)this.el.hidden=true;else if(!this.d.on&&!this.d.line)this.drop()});c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
    // a stop's name on a planned trip: go there on this train, instead of giving the trip up
    if(!small)c.addEventListener('click',e=>{if(performance.now()-(this.eat||-1e9)<80){e.stopPropagation();return}const b=e.target.closest('[data-p]'),K=b&&this.st.trip?.track();if(!K||!this.free)return;const q=this.st.places[+b.dataset.p],j=K.S.findIndex(o=>o.name===q.name||o.q===q);if(j<0)return;e.stopPropagation();this.go({K,j,t:K.S[j].t})},true)}
};
}
