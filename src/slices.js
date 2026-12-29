// Building the next landscape while the train rides. The slow methods are published in a second form that can stop part way (tools/net/slices.js writes
// it); here they are run a few thousandths of a second at a time between two pictures. Everything made meanwhile carries the number of its landscape
// and stays out of sight until the train crosses over.
'use strict';
const SL={
  bit:0x10000000, // things in the making are seen by no camera but their own
  gen:1,          // the landscape being ridden
  job:null,       // the one in the making
  active:false,   // is the code running now part of the making?
  end:0,q:null,
  now(){return SL.active?SL.job.gen:SL.gen},
  // is the slice used up? Asked at every step of every loop, so the clock itself is read less often where the steps are short
  due(){if(--SL.c>0)return false;const t=performance.now(),d=t-SL.tl;SL.tl=t;SL.c=SL.n=d<.12?Math.min(32,SL.n*2):d>.6?1:Math.max(1,SL.n>>1);return t>SL.end},c:0,n:1,tl:0,
  // the pausable form of a method, beside the ordinary one
  fn(f,g){f.gen=g;return f},
  *m(o,n,a){const f=o[n];SL.c=0;SL.n=1;if(f.gen){const w=SL.at;SL.at=n;const r=yield*f.gen.apply(o,a);SL.at=w;return r}if(SL.due())yield;SL.at=n;return f.apply(o,a)},
  *f(f,o,a){if(f.gen)return yield*f.gen.apply(o,a);if(SL.due())yield;return f.apply(o,a)},
  // called by the building code: does one method, in slices when a landscape is made on the way, in one go behind the waiting screen
  async run(o,n,...a){if(!SL.active)return o[n](...a);await SL.nap();const g=SL.m(o,n,a);for(;;){const r=g.next();if(r.done)return r.value;await SL.nap()}},
  // wait for the next slice
  nap(){if(!SL.active)return Promise.resolve();const J=SL.job;SL.active=false;SL.log?.push([SL.at,performance.now()-SL.t0]);return new Promise((r,x)=>{SL.q=[J,r,x]}).then(()=>SL.on(J))},
  // the time of a slice counts from here: what waits for this runs before the browser does anything else
  on(J){if(J.off)throw Error('dropped');SL.job=J;SL.active=true;SL.c=0;SL.n=1;SL.end=(SL.t0=SL.tl=performance.now())+SL.ms},
  ms:8,
  // wait for something outside: a file, a picture
  async wait(p){if(!SL.active)return p;const J=SL.job;SL.active=false;let v,e,bad=0;try{v=await p}catch(q){e=q;bad=1}if(J.off)throw Error('dropped');await new Promise((r,x)=>{SL.q=[J,r,x]});SL.on(J);if(bad)throw e;return v},
  // one slice, called between two pictures
  step(){const q=SL.q;if(!q)return 0;SL.q=null;q[1]();return 1},
  // when code stops without waiting any more
  over(){SL.active=false},
  begin(k){return SL.job={k,gen:++SL.last,set:{m:new Set(),t:new Set(),x:new Set()}}},
  last:1,
  // (Babylon tells of a new mesh only later, so its own lists are listened to instead)
  watch(sc){const tap=(n,f)=>{const o=sc[n];sc[n]=function(x,...a){f(x);return o.call(this,x,...a)}};
    tap('addMesh',m=>{m._gen=SL.now();if(SL.active){m.layerMask=SL.bit;SL.job.set.m.add(m)}else SL.seen=null});tap('removeMesh',m=>{if(m.layerMask!==SL.bit&&m.layerMask!==0)SL.seen=null});
    // Babylon asks every thing on its list whether it is to be drawn: those in the making, and those being cleared away, are left out
    const all=sc.getActiveMeshCandidates;sc.getActiveMeshCandidates=()=>{if(!SL.two?.())return all();if(!SL.seen){const d=sc.meshes.filter(m=>m.layerMask!==SL.bit&&m.layerMask!==0);SL.seen={data:d,length:d.length}}return SL.seen};
    tap('addTransformNode',n=>{if(SL.active)SL.job.set.t.add(n)});tap('addMaterial',x=>{if(SL.active)SL.job.set.x.add(x)});
    tap('addCamera',c=>{if(SL.active)c.layerMask|=SL.bit})}
};
