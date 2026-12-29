// Life on board: people in the seats, the crew at their work, and a few who get on and off at every stop.
// Everybody is placed in the measurements of the car itself (x to the right, z to the front), so they ride along with every curve and grade.
'use strict';
const CARS={
  // rows of seats: where the back of row 0 is, how far apart, where two people sit side by side, the height of the seat, the floor, the doorways
  steam:{n:10,z0:-7.05,dz:1.6154,x:[.64,1.12],y:1.78,floor:1.27,door:8.78,out:1.5,inn:8.3},
  car:{n:13,z0:-5.3,dz:.87,x:[.55,.97],y:1.61,floor:1.13,door:6.24,out:1.3,inn:5.9}};
class Riders{
  constructor(st){this.st=st;this.A=[];this.W=[];this.id=0;this.R=Math.random;this.crew=null;this.G=new Map();this.cut=1}
  get kind(){return this.st.train.kind||(this.st.train.electric?CARS.car:CARS.steam)}
  get folk(){return this.st.world?.life?.folk}
  // how full the cars are here: few people at the ends of a line, the most about the middle, and fewer still late at night
  load(){const st=this.st,P=st.places.filter(q=>q.line===st.line),a=P[0].s,b=P[P.length-1].s,f=clamp((st.at()-a)/((b-a)||1),0,1),h=SKY.h,day=h<5.5||h>22.5?.25:h<7||h>19.5?.6:(h>7&&h<9||h>16.5&&h<18.5)?1.15:1,K=this.kind,seats=K.n*4*st.train.coaches.length;
    return Math.round(seats*(st.train.electric?.1+.46*Math.pow(Math.sin(f*Math.PI),.8):.07+.33*Math.pow(Math.sin(f*Math.PI),.8))*day*(MEM.lite?.5:1))}
  person(o={}){const f=this.folk,p=f.spawn({kind:'m',x:0,z:0,y:0,ry:0,at:[0,0],act:'ride',...o});f.P.pop();p.look=0;p.id=++this.id;return p}
  taken(c,r,e,i){return this.A.some(p=>p.c===c&&p.r===r&&p.e===e&&p.i===i)}
  // a free pair of seats, looking near a door first when somebody has just stepped in
  bench(two,c,z){const K=this.kind,n=this.st.train.coaches.length,C=[];for(let k=0;k<n;k++){if(c!=null&&k!==c)continue;for(let r=0;r<K.n;r++)for(const e of[-1,1]){const a=this.taken(k,r,e,0),b=this.taken(k,r,e,1);if(a||b&&two)continue;if(b&&this.R()<.8)continue;C.push([k,r,e,b?0:1,(z==null?0:Math.abs(K.z0+r*K.dz-z)*.25)+this.R()*5])}}return C.sort((a,b)=>a[4]-b[4])[0]}
  sit(p,b,i){[p.c,p.r,p.e]=b;p.i=i??b[3];const K=this.kind;p.sx=p.e*K.x[p.i];p.sz=K.z0+p.r*K.dz}
  settle(p){const K=this.kind;p.mode='seat';p.act='ride';p.lx=p.sx;p.lz=p.sz;p.ly=K.y;p.lr=0;p.v=0;p.path=null}
  // one, two or three who belong together
  party(){const u=this.R(),g=++this.id,mk=(k,o)=>this.person({kind:k,g,...o}),mw=()=>this.R()<.45?'w':'m';if(u<.46)return[mk(mw(),{hobby:this.R()<.3?'paper':'window'})];if(u<.76)return[mk(mw(),{chat:1}),mk(mw(),{chat:-1})];if(u<.86)return[mk(mw(),{hobby:'window'}),mk(mw(),{hobby:'paper'})];return[mk(this.R()<.7?'w':'m',{chat:.5}),mk('c',{hobby:'window'})]}
  fill(){this.A=[];if(this.cut>0){this.W=[];this.G.clear()}this.at=null;const n=this.load();let t=0;while(this.A.length<n&&t++<200){const G=this.party(),b=this.A.length<n*.4&&this.bench(G.length>1,this.st.coach)||this.bench(G.length>1);if(!b)break;G.forEach((p,i)=>{this.sit(p,b,G.length>1?i:b[3]);this.settle(p);this.A.push(p)})}}
  local(c,x,z){const m=c.m.position,r=c.m.rotation.y,a=x-m.x,b=z-m.z;return[a*Math.cos(r)-b*Math.sin(r),a*Math.sin(r)+b*Math.cos(r)]}
  base(c){const m=c.m.computeWorldMatrix(true).m;return[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10],m[12],m[13],m[14]]}
  ground(q,x,z){const w=this.st.world,h=w.top(x,z);if(this.st.line.electric||!q||w.part.small?.includes(q.name))return h;const s=q.s-w.part.base,p=w.line.at(s);return Math.hypot(p.x-x,p.z-z)<40&&Math.abs((x-p.x)*p.tz-(z-p.z)*p.tx)<5.7?Math.max(h,p.y+.12):h}
  stopHere(d=9){const st=this.st;return st.places.find(q=>q.line===st.line&&Math.abs(st.gap(q))<d)}
  // can this spot be seen just now, near enough to notice somebody turn up or go?
  seen(x,z,far=215){const c=this.cam;if(!c||this.cut>0)return false;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d>far)return false;if(d<12)return true;const y=this.st.scene.activeCamera.rotation.y;return(dx*Math.sin(y)+dz*Math.cos(y))/d>.35}
  // the stops ahead and just behind: first the ways round each are worked out, then people gather there while the train is still far off
  scan(){const st=this.st,w=st.world,L=w.line,far=MEM.lite?560:760;for(const[q,g]of this.G)if(Math.abs(st.gap(q))>far+260||g.w!==w&&g.w!=null&&!this.within(q))this.G.delete(q);
    const Q=[];for(const q of st.places){if(q.line!==st.line||this.G.has(q)||!this.within(q))continue;const g=st.gap(q);if(g>-12&&g<far)Q.push([g,q])}
    Q.sort((a,b)=>a[0]-b[0]);for(const[,q]of Q.slice(0,3)){const s=q.s-w.part.base,dep=w.depots.find(o=>Math.abs(o.s-s)<30),k=dep?.side||1,p=L.off(s,k*(w.edge(s,k)+3.6));this.G.set(q,{w,k,dep,ways:new Ways(w,p[0],p[2],dep),met:0})}}
  within(q){const w=this.st.world,s=q.s-w.part.base;return s>=20&&s<=w.line.len-20}
  // who waits at a stop where nobody happens to stand yet. Some are there already, unless that place is in plain sight; the others are on their way from a door or down the street
  gather(q){const st=this.st,w=st.world,L=w.line,s=q.s-w.part.base,K=this.kind,R=this.R,G=this.G.get(q);if(!G||G.met)return;G.met=1;const k=G.k,D=st.train.dir,have=this.waiters(q,1).length,want=Math.min(4,1+(R()*3|0)),n=Math.max(want-have,R()<.6?1:0),v=st.train.v;
    for(let i=0;i<n;i++){const c=st.line.electric?(R()<.6?-1:1)*K.door+(R()-.5)*2.6:(R()-.5)*30,l=w.edge(s,k)+(st.line.electric?(w.inStreet(s,5)?3.6:3.1)+R()*1.3:3.2+R()*1.2),p=L.off(clamp(s+c*D,2,L.len-2),k*l),a=L.at(s);
      if(!w.town_.free(p[0],p[2],0,[.35,.35]))continue;const face=Math.atan2(-a.tz*k,a.tx*k)+(R()-.5)*.8,hid=!this.seen(p[0],p[2]);let way=null;
      if(!hid||R()<.5){const o=G.ways.pick(R,o=>o.door||!this.seen(G.ways.px(o.k),G.ways.pz(o.k),150)),P=o&&G.ways.route(p[0],p[2],o);if(P){P.reverse();P.push([p[0],p[2]]);
          // as far along as it takes to be there about when the train is, but never into view out of nowhere
          const len=P.reduce((m,e,i)=>i?m+Math.hypot(e[0]-P[i-1][0],e[1]-P[i-1][1]):0,0),T=Math.max(0,st.gap(q))/Math.max(5,v*.8)+4;let skip=Math.max(0,len-1.2*T*(.55+R()*.5));if(hid||skip<1){const Q=P.map(e=>e.slice());let r=skip;while(Q.length>1&&r>0){const d=Math.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1]);if(d<=r){r-=d;Q.shift()}else{const f=r/d;Q[0]=[Q[0][0]+(Q[1][0]-Q[0][0])*f,Q[0][1]+(Q[1][1]-Q[0][1])*f];r=0}}if(Q.length>1&&!this.seen(...Q[0]))way=Q}
          if(!way&&(o.door||!this.seen(...P[0],150)))way=P}}
      if(!way&&!hid)continue;const at=way?way.shift():[p[0],p[2]],o=this.person({kind:R()<.45?'w':R()<.2?'c':'m',x:at[0],z:at[1],y:this.ground(q,at[0],at[1]),ry:way?Math.atan2(way[0][0]-at[0],way[0][1]-at[1]):face});o.act='stand';o.mode=way?'come':'wait';o.way=way;o.face=face;o.q=q;o.pace=1.15+R()*.3;o.hold=!o.kid&&R()<.3?'case':null;this.W.push(o)}}
  waiters(q,all){return[...this.W.filter(p=>(p.mode==='wait'||p.mode==='come'&&(all||p.way.length<2&&Math.hypot(p.way[0]?.[0]-p.x,p.way[0]?.[1]-p.z)<14))&&p.q===q),...(this.folk?.P||[]).filter(p=>p.act==='wait'&&!p.hid&&!p.off&&p.head!==0&&p.stop&&Math.abs(p.stop.s+this.st.world.part.base-q.s)<30&&this.folk.about(p))]}
  // the exchange at a stop: some leave, about as many come, and the numbers drift towards what is usual on this part of the line
  open(q){const st=this.st,T=st.train,K=this.kind,R=this.R,el=T.electric,n=this.A.filter(p=>p.mode==='seat').length,P=st.places.filter(o=>o.line===st.line),end=!st.line.loop&&(q===P[T.dir>0?P.length-1:0]),d=this.load()-n,few=el?1+(R()*2.6|0):2+(R()*4|0),off=end?n:clamp(few+Math.max(0,-d),1,el?6:10),on=end?0:clamp(few+Math.max(0,d),0,el?6:9);
    const dep=st.world.depots.find(o=>Math.abs(o.s+st.world.part.base-q.s)<30),sd=dep?.side||1,k=sd*T.dir,s0=q.s-st.world.part.base;this.over=st.world.edge(s0,sd)-sd*st.world.keep(s0,T.dir);let left=off,t=0;while(left>0&&t++<40){const S=this.A.filter(p=>p.mode==='seat');if(!S.length)break;const a=S[R()*S.length|0],G=S.filter(p=>p.g===a.g&&p.c===a.c);G.forEach((p,i)=>this.leave(p,k,q,i*.7+(off-left)*.55));left-=G.length}
    const W=this.waiters(q);for(const p of W)p.dd=Math.min(...T.coaches.flatMap(c=>{const[x,z]=this.local(c,p.x,p.z);return[-K.door,K.door].map(e=>Math.hypot(x,z-e))}));W.sort((a,b)=>a.dd-b.dd);let pr=null;W.slice(0,on).forEach((p,i)=>{pr=this.enter(p,k,i,pr)});this.k=k;this.t0=0;this.more=Math.max(0,Math.min(3,on)-W.length)}
  leave(p,k,q,wait){const K=this.kind,R=this.R,e=p.lz>=0?1:-1;p.mode='out';p.act='ride';p.wait=.8+wait+R();p.q=q;p.path=[[0,p.sz+.25],[0,e*K.inn],[0,e*K.door],[k*K.out*.8,e*K.door],[k*(2.6+(this.over||0)+R()*1.6),e*K.door+(R()-.5)*1.6]]}
  enter(w,k,i,prev){const T=this.st.train,K=this.kind,R=this.R;let best=null;T.coaches.forEach((c,ci)=>{const[x,z]=this.local(c,w.x,w.z);for(const e of[-1,1]){const d=Math.hypot(x-k*2,z-e*K.door);if(!best||d<best[0])best=[d,ci,e,x,z]}});if(!best||best[0]>36||best[0]/1.15+i*.75>19)return null;const[,ci,e,x,z]=best;
    let p=w;if(w.mode!=='wait'&&w.mode!=='come'){p={...w,mode:'',id:++this.id,at:[0,0],stop:null,path:null};w.hid=true;w.moved=1;w.gone=1}else{this.W.splice(this.W.indexOf(w),1);w.way=null}
    const mate=prev&&prev.c===ci&&!this.taken(ci,prev.r,prev.e,0)&&R()<.55;if(mate){this.sit(p,[ci,prev.r,prev.e],0);p.g=prev.g;if(!p.kid&&!prev.kid){p.chat=1;prev.chat=-1;prev.hobby=null}}else{const b=this.bench(false,ci,e*K.door);if(!b){if(w!==p)w.hid=false;else{w.mode='wait';this.W.push(w)}return null}this.sit(p,b);p.g=++this.id;p.chat=0;p.hobby=R()<.3&&!p.kid?'paper':'window'}
    p.act='stand';p.mode='in';p.wait=.5+i*.75+R()*.5;p.lx=x;p.lz=z;p.lr=0;p.ly=null;p.path=[[k*Math.max(2.05,K.out+.5),e*K.door],[k*K.out*.8,e*K.door],[0,e*K.door],[0,e*K.inn],[0,p.sz+.25],[p.sx,p.sz]];this.A.push(p);return p}
  // along the path at a walk; the height follows from where the feet are
  walk(p,dt,q){const K=this.kind,T=this.st.train,c=T.coaches[p.c];if((p.wait-=dt)>0){p.v=0;return false}if(p.mode==='out'&&p.hold)p.hold=null;p.act='stand';let left=1.15*dt;p.v=1.15;while(left>0&&p.path.length){const g=p.path[0],dx=g[0]-p.lx,dz=g[1]-p.lz,d=Math.hypot(dx,dz);if(d>.05){const y=Math.atan2(dx,dz);p.lr+=clamp(ang(y-p.lr),-dt*7,dt*7)}if(d<=left){p.lx=g[0];p.lz=g[1];left-=d;p.path.shift()}else{p.lx+=dx/d*left;p.lz+=dz/d*left;left=0}}
    p.ph+=1.15*dt*4.55/p.sc;const a=Math.abs(p.lx),hi=K.floor;if(a>K.out*.8){const b=this.base(c),x=b[9]+b[0]*p.lx+b[6]*p.lz,z=b[11]+b[2]*p.lx+b[8]*p.lz,g=this.ground(q,x,z)-b[10],u=clamp((a-K.out*.8)/.75,0,1);p.ly=hi+(g-hi)*Math.min(1,Math.ceil(u*3-.001)/3*.4+u*.6)}else p.ly=hi;return !p.path.length}
  step(dt,cam,snap){const st=this.st,T=st.train,F=this.folk;if(!F||!T)return;const s=st.at(),line=st.line,k=st.k||1,sim=Math.min(dt*k,.5),wd=st.world.d,gx=cam.x+(wd.dx||0),gz=cam.z+(wd.dz||0);this.cam=cam;if(this.gx==null||Math.hypot(gx-this.gx,gz-this.gz)>Math.max(60,T.v*dt*k*4))this.cut=1;else this.cut-=dt;this.gx=gx;this.gz=gz;
    if(this.F!==F){ // over the edge into the next landscape: those outside keep their places
      const o=this.wd;if(!o||this.cut>0)this.W=[];else{const x=(o.dx||0)-(wd.dx||0),z=(o.dz||0)-(wd.dz||0);for(const p of this.W){p.x+=x;p.z+=z;for(const e of p.way||[]){e[0]+=x;e[1]+=z}}}this.F=F;this.wd=wd;for(const[q,g]of this.G)if(g.met)g.w=null;else this.G.delete(q)}if(this.line!==line||this.n!==T.coaches.length||this.s==null||Math.abs(s-this.s)>Math.max(260,T.v*dt*k*4)&&!(line.loop&&Math.abs(Math.abs(s-this.s)-st.END)<60)){this.line=line;this.n=T.coaches.length;this.fill();this.done=null}this.s=s;
    const here=T.v<.05?this.stopHere():null;if((this.sc=(this.sc||0)-dt)<=0||here&&!this.G.has(here)){this.sc=.4;this.scan()}
    for(const[q,g]of this.G){if(!g.w)continue;if(!g.ways.ready){g.ways.step(q===here?4:this.cut>0?6:MEM.lite?.6:1);break}}
    for(const[q,g]of this.G){if(!g.w||g.met)continue;const d=st.gap(q);if(q===here&&this.cut>0||g.ways.ready&&d<Math.max(330,Math.min(620,T.v*38))||d<250&&this.cut>0){if(this.cut>0)g.ways.step(25);this.gather(q)}}
    if(here&&this.done!==here&&dt>0){this.done=here;this.open(here)}if(!here&&T.v>2)this.done=null;
    this.t0=(this.t0||0)+sim;let hold=false;const mv=T.v>.6,K=this.kind;
    for(let i=this.A.length-1;i>=0;i--){const p=this.A[i];if(p.mode==='seat')continue;if(mv){if(p.mode==='out'&&p.path.length>2){this.settle(p);continue}if(p.mode==='in'&&p.path.length>4){this.A.splice(i,1);this.stand(p,'wait');continue}}
      const end=dt>0&&(this.walk(p,sim,this.done)||mv&&p.mode==='out'&&p.path.length===1&&Math.abs(p.lx)>K.out+.3);if(p.path&&(p.mode==='out'?p.path.length>1:p.path.length>3))hold=true;if(!end)continue;if(p.mode==='in'){this.settle(p);continue}
      this.A.splice(i,1);this.stand(p,'gone')}
    this.holding=hold&&this.t0<26;
    // those outside, before and after
    if(dt>0)this.outside(sim,here);for(const p of this.W){p.look=Math.sin(SURF.t*.23+p.seed)*.4;if(Math.hypot(p.x-cam.x,p.z-cam.z)<Math.max(260,SURF.far??0))F.draw(p,SURF.t,false)}
    // those on board: only cars close enough to look into
    const t=SURF.t,B=T.coaches.map(c=>{const d=Math.hypot(c.m.position.x-cam.x,c.m.position.z-cam.z);return d<130?this.base(c):null});
    // people outside close to each car, in the car's own measurements
    const O=T.coaches.map((c,i)=>{if(!B[i]||T.v<.8)return null;const L=[];for(const f of F.P){if(f.hid||f.off||f.gone||Math.abs(f.l)>42)continue;const[x,z]=this.local(c,f.x,f.z);if(Math.abs(x)>2.6&&Math.abs(x)<42&&z>-16&&z<34)L.push([x,z,f])}return L});
    for(const p of this.A){const b=B[p.c];if(!b)continue;p.base=b;const x=b[9]+b[0]*p.lx+b[6]*p.lz,z=b[11]+b[2]*p.lx+b[8]*p.lz;if(Math.hypot(x-cam.x,z-cam.z)<.43)continue;this.mood(p,t,dt);this.greet(p,O[p.c],T,dt);F.draw(p,t,false)}
    this.men(dt,cam,t,B)}
  // off the car and onto the ground, in the measurements of the landscape
  stand(p,mode){const T=this.st.train,b=this.base(T.coaches[p.c]);p.x=b[9]+b[0]*p.lx+b[6]*p.lz;p.z=b[11]+b[2]*p.lx+b[8]*p.lz;p.ry=T.coaches[p.c].m.rotation.y+p.lr;p.q??=this.done||this.st.cur();p.y=this.ground(p.q,p.x,p.z);p.base=null;p.path=null;p.way=null;p.end=null;p.act='stand';p.mode=mode;p.face=p.ry;p.v=0;p.pace=1.1+this.R()*.3;this.W.push(p)}
  // everybody on foot by the stops: on the way to the train, waiting, or on the way home
  outside(sim,here){const c=this.cam,cap=MEM.lite?26:64,F=this.folk;
    this.W=this.W.filter(p=>!p.over&&Math.hypot(p.x-c.x,p.z-c.z)<420);if(this.W.length>cap){const far=this.W.filter(p=>!this.seen(p.x,p.z)).sort((a,b)=>Math.hypot(b.x-c.x,b.z-c.z)-Math.hypot(a.x-c.x,a.z-c.z)).slice(0,this.W.length-cap);if(far.length)this.W=this.W.filter(p=>!far.includes(p))}
    for(const p of[...this.W]){p.v=0;if(p.mode==='gone'&&!p.end){const g=this.G.get(p.q),w=g?.w&&g.ways;if(w&&!w.ready)continue; // those who belong together leave together
        if(w){const key=p.g,o=w.goal.get(key)||w.pick(this.R);if(o){w.goal.set(key,o);const P=w.route(p.x,p.z,o);if(P){p.way=P;p.end=o}}}
        if(!p.end){p.end={};const y=p.ry,l=26;p.way=F.room(p.x+Math.sin(y)*l,p.z+Math.cos(y)*l,.5,3)&&F.room(p.x+Math.sin(y)*l/2,p.z+Math.cos(y)*l/2,.5,3)?[[p.x+Math.sin(y)*l,p.z+Math.cos(y)*l]]:[]}}
      if(p.way?.length)this.stride(p,sim);else if(p.mode==='come'){p.mode='wait';p.way=null;if(here===p.q&&this.more>0&&this.t0<8){this.more--;this.enter(p,this.k,0,null);continue}}
      else if(p.mode==='gone'&&p.end){if(p.end.door)p.over=1;else if(!this.seen(p.x,p.z,190))p.over=1}
      if(p.mode==='wait'&&p.face!=null)p.ry+=clamp(ang(p.face-p.ry),-sim*2.5,sim*2.5)}}
  // a walk along the way, round anybody who stands in it
  stride(p,sim){let left=p.pace*sim;p.v=p.pace;const x0=p.x,z0=p.z;while(left>0&&p.way.length){const g=p.way[0],dx=g[0]-p.x,dz=g[1]-p.z,d=Math.hypot(dx,dz);if(d<=left){p.x=g[0];p.z=g[1];left-=d;p.way.shift()}else{p.x+=dx/d*left;p.z+=dz/d*left;left=0}}
    const last=p.end?.door&&p.way.length<3||p.mode==='come'&&p.way.length<2;if(!last&&sim<.3){if(p.mode==='gone'||p.mode==='come'){const y=Math.atan2(p.x-x0,p.z-z0),near=(o,r)=>{if(o===p||o.hid)return;const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);if(d>r||d<.01||dx*Math.sin(y)+dz*Math.cos(y)<-.1)return;const e=(r-d)*Math.min(1,sim*5),a=dx*Math.cos(y)-dz*Math.sin(y)>0?-1:1,X=p.x+Math.cos(y)*a*e,Z=p.z-Math.sin(y)*a*e;if(this.folk.room(X,Z,.3,2.3)){p.x=X;p.z=Z}};for(const o of this.W)near(o,.75);if((p.nt=(p.nt||0)-sim)<0){p.nt=.7;p.nb=this.folk.P.filter(o=>(o.act==='wait'||o.act==='talk'||o.act==='sweep')&&!o.hid&&Math.hypot(o.x-p.x,o.z-p.z)<4)}for(const o of p.nb||[])near(o,.8)}}
    if(p.way.length){const g=p.way[0],y=Math.atan2(g[0]-p.x,g[1]-p.z);p.ry+=clamp(ang(y-p.ry),-sim*5,sim*5)}p.ph+=p.pace*sim*4.55/p.sc;const h=p.end?.kind==='station'&&p.way.length<2?p.y:this.ground(p.q,p.x,p.z);p.y=Math.abs(h-p.y)>1.5?h:p.y+(h-p.y)*Math.min(1,sim*9)}
  // what somebody in a seat is doing: talk with the neighbour, read, or watch the country go by
  mood(p,t,dt){let k=0;if(p.mode!=='seat'){p.hold=p.hold==='paper'?null:p.hold;p.gest=0}else if(p.chat){const mate=p.i?-1:1,turn=Math.sin(t*.31+(p.g%50))*(p.chat>0?1:-1);k=mate*p.e*(turn>-.2?.95:.45)+Math.sin(t*.7+p.seed)*.12;p.gest=turn>.1?Math.max(0,Math.sin(t*1.9+p.seed))*Math.max(0,Math.sin(t*.47+p.seed)):0;p.hold=null}
    else if(p.hobby==='paper'){k=Math.sin(t*.2+p.seed)>.93?p.e*.8:0;p.hold='paper';p.gest=0}else{const u=Math.sin(t*(p.kid?.33:.13)+p.seed);k=u>-.25?p.e*(.75+.35*Math.sin(t*.21+p.seed)):u<-.8?-p.e*.4:.1;p.hold=null;p.gest=0}
    p.look+=(k-p.look)*Math.min(1,(dt||.02)*3)}
  // passing somebody on their own side of the car, some riders turn in the seat and wave out of the window; then they sit back again
  greet(p,L,T,dt){dt=dt||0;let g=null;if(p.mode==='seat'&&L){let m=1e9;for(const o of L){const z=o[1]-p.lz,d=Math.hypot(o[0]-p.lx,z);if(o[0]*p.e>0&&z>-5&&z<20&&d<m){m=d;g=o}}}
    p.rest=(p.rest||0)-dt;if(g&&!p.hail&&p.rest<=0&&g[2]!==p.met){p.met=g[2];if(this.R()<(p.kid?.75:p.hobby==='paper'?.06:p.i?.32:.1)){p.hail=2.2+this.R()*2.4;p.we=p.e}else p.rest=3+this.R()*4}
    if(p.hail){p.hail-=dt;if(!g||p.hail<=0){p.hail=0;p.rest=20+this.R()*30}}const on=p.hail>0&&g,k=Math.min(1,dt*4);let tw=0;
    if(on){const y=Math.atan2(g[0]-p.lx,g[1]-p.lz);tw=clamp(y*.7,-1.05,1.05);p.hold=null;p.gest=0;p.look+=(clamp(y-tw,-.8,.8)-p.look)*k}p.tw=(p.tw||0)+(tw-(p.tw||0))*k;p.w+=((on&&Math.abs(p.tw)>.35?1:0)-p.w)*k;if(!on&&p.w<.01)p.w=0}
  // ---- the crew
  uniform(o){const p=this.person({kind:'m',...o});p.tone=[1,1,1];p.sc=1;return p}
  men(dt,cam,t,B){const st=this.st,T=st.train,F=this.folk,m=T.loco.m;if(!this.crew||this.crew.el!==!!T.electric){const blue=hex('#28303f'),bib=hex('#5d7490'),sh=hex('#a9b5bd');this.crew={el:!!T.electric,drv:this.uniform(T.electric?{}:{work:1}),con:this.uniform({})};const c=this.crew;c.con.head=0;c.con.c1=c.con.c2=blue;c.con.cz=0;c.con.cd=1;c.con.cc=0;c.con.pause=0;if(T.electric){c.drv.head=0;c.drv.c1=c.drv.c2=blue}else{c.drv.head=0;c.drv.c1=bib;c.drv.c2=bib;c.fire=this.uniform({work:1});c.fire.head=0;c.fire.c1=sh;c.fire.c2=bib;c.fire.turn=0}}
    const c=this.crew,b=this.base(T.loco),near=Math.hypot(b[9]-cam.x,b[11]-cam.z)<120,W=(x,y,z)=>[b[9]+b[0]*x+b[3]*y+b[6]*z,b[10]+b[1]*x+b[4]*y+b[7]*z,b[11]+b[2]*x+b[5]*y+b[8]*z],away=(x,z,r)=>{const q=W(x,3,z);return Math.hypot(q[0]-cam.x,q[2]-cam.z)>r},D=c.drv;
    if(near){D.base=b;D.act='stand';D.v=0;D.lr=0;D.tall=.905;const v=T.v;
      if(T.crew)T.crew(D,W,t,v,this.k);else if(T.electric){const n=T.notch.rotation.y,a=T.air.rotation.y;const E=T.E||0,U=T.U||0;D.lx=-.02;D.lz=6.33+E;D.ly=1.13+U;D.grip={'-1':W(-.52+Math.sin(n)*.16,2.15+U,6.7+E+Math.cos(n)*.16),1:W(.5-Math.sin(a)*.18,2.18+U,6.8+E-Math.cos(a)*.18)};D.look=Math.sin(t*.27)*.22+(v<.05?this.k||1:0)*.7}
      else{const r=T.lever.rotation.z,h=T.handle.rotation.y,z=-2.93;D.lx=1.0;D.lz=-3.45;D.ly=1.65;D.grip={'-1':W(Math.cos(r)*.72,2.86+Math.sin(r)*.72,z)};if(T.brake>.04||v<.05)D.grip[1]=W(.92-Math.sin(h)*.2,2.73,-2.85-Math.cos(h)*.2);else D.grip[1]=W(1.36,2.84,-3.3);
        D.look=v<.05?.7*(this.k||1):Math.sin(t*.27)>.8?-.75:.14+Math.sin(t*.4)*.16}
      if((st.auto||st.still)&&away(D.lx,D.lz,.5))F.draw(D,t,false);if(c.fire&&(st.auto||st.still||st.eng?.mate))this.fireman(c.fire,b,W,dt,t,away)}
    // the conductor goes through the cars, and stands at the door when the train is in
    const C=c.con,K=this.kind,here=T.v<.05,lim=K.inn-.35;if(dt>0){if(here&&this.done){const e=C.cz>=0?1:-1,to=e*(K.door+.0);C.v=Math.abs(to-C.cz)>.06?1:0;C.cz+=clamp(to-C.cz,-dt,dt);C.lr=C.v?(e>0?0:Math.PI):(this.k||1)*Math.PI/2}else if(C.pause>0){C.pause-=dt;C.v=0}else{C.v=.75;C.cz+=C.cd*.75*dt;C.lr=C.cd>0?0:Math.PI;if(this.R()<dt*.22){C.pause=2+this.R()*4;C.lr+=(this.R()<.5?1:-1)*1.2}if(Math.abs(C.cz)>lim){C.cz=Math.sign(C.cz)*lim;C.cd=-C.cd;if(T.coaches.length>1&&this.R()<.5&&!B[C.cc]){C.cc=this.R()*T.coaches.length|0}}}C.ph+=C.v*dt*4.55}
    if(C.cc>=T.coaches.length)C.cc=0;const q=B[C.cc];if(q&&dt>=0){C.base=q;C.act='stand';C.lx=0;C.lz=C.cz;C.ly=K.floor;C.look=C.v?Math.sin(t*.6)*.5:Math.sin(t*.9)*.25;const x=q[9]+q[6]*C.cz,z=q[11]+q[8]*C.cz;if(Math.hypot(x-cam.x,z-cam.z)>.6)F.draw(C,t,false)}}
  // he sits at his window until the fire wants coal: then a few shovelfuls, from the tender to the fire door
  fireman(p,b,W,dt,t,away){const T=this.st.train;p.base=b;p.t=(p.t??20)+(dt||0);const cyc=T.throttle>.25?34:80,u=p.t%cyc,on=u<13.2&&T.v>.5;if(!on){p.act='ride';p.mode='seat';p.lx=-1.08;p.lz=-4.33;p.ly=2.29;p.lr=0;p.grip=null;p.v=0;p.look=Math.sin(t*.19)>.2?-.6:.25;p.bend=0}
    else{const w=u%3.3,s=clamp((w-1.1)/.6,0,1)-clamp((w-2.7)/.6,0,1),e=s*s*(3-2*s);p.act='stand';p.lx=-.36;p.lz=-4.25;p.ly=1.65;p.lr=Math.PI*(1-e)-.12*e;p.v=0;const dig=clamp(1-Math.abs(w-.7)/.5,0,1),put=clamp(1-Math.abs(w-2.15)/.4,0,1);p.bend=.42+dig*.2;p.look=0;
      const c=Math.cos(p.lr),n=Math.sin(p.lr),at=(x,y,z)=>W(p.lx+c*x+n*z,p.ly+y,p.lz-n*x+c*z),f=.12+dig*.18+put*.22,A=at(-.16,1.0+put*.04,f),Bk=at(.14,.78-dig*.18+put*.05,f+.34);p.grip={'-1':A,1:Bk};
      let y=[A[0]-Bk[0],A[1]-Bk[1],A[2]-Bk[2]];const l=Math.hypot(...y);y=y.map(q=>q/l);const sx=b[0]*c-b[6]*n,sz=b[2]*c-b[8]*n;let X=[sx,b[1],sz];const d=X[0]*y[0]+X[1]*y[1]+X[2]*y[2];X=X.map((q,i)=>q-y[i]*d);const m=Math.hypot(...X);X=X.map(q=>q/m);const Z=[X[1]*y[2]-X[2]*y[1],X[2]*y[0]-X[0]*y[2],X[0]*y[1]-X[1]*y[0]];this.folk.K[(w>.75&&w<2.15)?'coalful':'shovel'].add([...X,...y,...Z,...Bk])}
    if(away(p.lx,p.lz,.5))this.folk.draw(p,t,false)}
}
SL.fn(Riders.prototype.fill,function*(){this.A=[];if(this.cut>0){this.W=[];this.G.clear()}this.at=null;const n=this.load();let t=0;while(this.A.length<n&&t++<200){if(SL.due())yield;{const G=this.party(),b=this.A.length<n*.4&&this.bench(G.length>1,this.st.coach)||this.bench(G.length>1);if(!b)break;G.forEach((p,i)=>{this.sit(p,b,G.length>1?i:b[3]);this.settle(p);this.A.push(p)})}}});
// hand on a lever: shoulder, elbow and wrist worked out from where the lever is
Folk.prototype.reach=function(p,B,e,g,sh){const K=this.K,S=limb(B,e*.2,.45,0),o=[S[9],S[10],S[11]],k=p.sc,a=.285*k,b=.33*k;let d=[g[0]-o[0],g[1]-o[1],g[2]-o[2]];const l0=Math.hypot(...d)||1,l=clamp(l0,.12,(a+b)*.995);d=d.map(q=>q/l0);
  let n=[B[0]*e*.45-B[3]-B[6]*.25,B[1]*e*.45-B[4]-B[7]*.25,B[2]*e*.45-B[5]-B[8]*.25];const q=n[0]*d[0]+n[1]*d[1]+n[2]*d[2];n=n.map((v,i)=>v-d[i]*q);const m=Math.hypot(...n)||1;n=n.map(v=>v/m);const u=(a*a+l*l-b*b)/(2*l),h=Math.sqrt(Math.max(0,a*a-u*u)),E=o.map((v,i)=>v+d[i]*u+n[i]*h),G=o.map((v,i)=>v+d[i]*l);
  const bone=(P,Q)=>{let y=P.map((v,i)=>v-Q[i]);const s=Math.hypot(...y)||1;y=y.map(v=>v/s);let z=[B[6],B[7],B[8]];const w=z[0]*y[0]+z[1]*y[1]+z[2]*y[2];z=z.map((v,i)=>v-y[i]*w);let r=Math.hypot(...z);if(r<.15){z=n.map((v,i)=>v-y[i]*(n[0]*y[0]+n[1]*y[1]+n[2]*y[2]));r=Math.hypot(...z)||1}z=z.map(v=>v/r);const x=[y[1]*z[2]-y[2]*z[1],y[2]*z[0]-y[0]*z[2],y[0]*z[1]-y[1]*z[0]];return[...x.map(v=>v*k),...y.map(v=>v*k),...z.map(v=>v*k),...P]};
  K.arm.add(bone(o,E),p.c1);const f=bone(E,G);K.fore.add(f,p.c1);K.hand.add(f,sh)};

// ---- where feet stand in a paved street: the ground grid can lie well below the sidewalk that is drawn over it, so everybody (and every barrel) takes the higher of the two
{const F0=Folk.prototype;Object.assign(World.prototype,{
  // height of the paving at x,z, or -1e9 where there is none
  pavedAt(x,z){return Math.max(this.cityAt(x,z),this.slabAt(x,z))},
  // small-town main streets: their sidewalks were noted down, triangle by triangle, when they were drawn
  slabAt(x,z){let h=-1e9;for(const[a,b,c]of this.slabs?.get((x/8|0)*8192+(z/8|0))||[]){const D=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(D)<1e-4)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/D,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/D;if(u>-.01&&v>-.01&&u+v<1.01)h=Math.max(h,u*a[1]+v*b[1]+(1-u-v)*c[1])}return h},
  cityAt(x,z){const S=World.street;if(!S.cab(this)||!this.cross)return -1e9;const L=this.line,E=S.lane(this).len;let G=this.paveG;if(!G){G=this.paveG=new Map();for(let s=0;s<E;s+=4){const p=L.at(s),k=(p.x/32|0)*4096+(p.z/32|0);let a=G.get(k);if(!a)G.set(k,a=[]);a.push([p.x,p.z,s])}}
    let b=1e9,s=0;const i0=x/32|0,j0=z/32|0;for(let i=i0-1;i<i0+2;i++)for(let j=j0-1;j<j0+2;j++)for(const q of G.get(i*4096+j)||[]){const d=(q[0]-x)**2+(q[1]-z)**2;if(d<b){b=d;s=q[2]}}if(b>900)return -1e9;
    let p;for(let k=0;k<2;k++){p=L.at(s);s=clamp(s+(x-p.x)*p.tx+(z-p.z)*p.tz,0,E-.1)}if(S.thru(this,s,3)||this.part.way&&s>this.part.way[0]-1&&s<this.part.way[1]+1)return -1e9;p=L.at(s);
    const l=(x-p.x)*p.tz-(z-p.z)*p.tx-S.M(this,s),o=Math.abs(l),e=l<0?-1:1,h=S.H(this,s);if(Math.hypot(x-p.x,z-p.z)>o+4.5+3)return -1e9;
    if(o<=h)return p.y-(o<3.4?.045:.045+.085*(o-3.4)/Math.max(.1,h-3.4));
    if(o<=h+3.6&&this.paved?.some(q=>q[0]===e&&s>=q[1]&&s<=q[2]))return p.y+.03+.04*Math.min(1,(o-h)/3.6);
    if(o<h+5.5&&this.cross.some(q=>s>=q[0]&&s<=q[1])){const g=this.h(x,z)+.085,f=clamp((o-h)/6,0,1);return Math.max(g,(p.y-.13)*(1-f)+g*f)}return -1e9},
  // the height to stand on
  top(x,z){return Math.max(this.h(x,z),this.pavedAt(x,z))}});
const sp=F0.spawn;F0.spawn=function(o){if(o.y!=null){const t=this.w.pavedAt(o.x,o.z);if(o.path&&!o.path.up){const G=o.path;G.up=1;for(let i=G.length-1;i>0;i--){const a=G[i-1],b=G[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/1.6),q=[];for(let k=1;k<n;k++){const u=k/n,m=a.map((v,j)=>v+(b[j]-v)*u);if(this.w.pavedAt(m[0],m[2])>m[1]+.05)q.push(m)}G.splice(i,0,...q)}for(const g of o.path)g[1]=Math.max(g[1],this.w.pavedAt(g[0],g[2])+.03)}if(t>o.y&&t-o.y<2.5&&o.act!=='swing')o.y=t+.02}return sp.call(this,o)};
const st=F0.still;F0.still=function(n,x,y,z,...a){const t=this.w.pavedAt(x,z);return st.call(this,n,x,t>y&&t-y<1.4?t:y,z,...a)}}

// note down where sidewalks are drawn, for slabAt
{const b0=World.prototype.build,m0=Geo.prototype.mesh;let now=null;World.prototype.build=async function(...a){now=this;try{return await b0.apply(this,a)}finally{if(now===this)now=null}};
Geo.prototype.mesh=function(name,...a){if(now&&(name==='walk'||name==='street'||name==='ballast')&&!World.street.cab(now)){const S=now.slabs??=new Map(),P=this.p,I=this.i,v=i=>[P[i*3],P[i*3+1],P[i*3+2]];for(let i=0;i<I.length;i+=3){const t=[v(I[i]),v(I[i+1]),v(I[i+2])],X=t.map(q=>q[0]),Z=t.map(q=>q[2]);if(Math.max(...X)-Math.min(...X)>60||Math.max(...Z)-Math.min(...Z)>60||Math.abs((X[1]-X[0])*(Z[2]-Z[0])-(X[2]-X[0])*(Z[1]-Z[0]))<.3)continue;for(let x=Math.min(...X)/8|0;x<=(Math.max(...X)/8|0);x++)for(let z=Math.min(...Z)/8|0;z<=(Math.max(...Z)/8|0);z++){const k=x*8192+z;let l=S.get(k);if(!l)S.set(k,l=[]);l.push(t)}}}return m0.call(this,name,...a)}}

// Who is out changes with the hour and the season. Nobody turns up or goes home in plain sight: the change waits until that spot is out of view or far off.
// When the clock itself is moved, or a cut scene is playing, everybody changes at once.
{const ab=Folk.prototype.about;Folk.prototype.about=function(p){const v=!!ab.call(this,p),t=SKY.day*24+SKY.h;if(this.clk==null||Math.abs(t-this.clk)>.25)this.turnN=(this.turnN||0)+1;this.clk=t;
  const st=window.ride,r=st?.riders;if(p.on===undefined||p.on===v||p.tn!==this.turnN||!r||st.cut||!r.seen(p.x,p.z)){p.on=v;p.tn=this.turnN}return p.on}}
