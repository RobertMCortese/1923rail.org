// What the summer of 1923 adds to the steam loop: the Western Pacific's freight line into San Jose, finished in 1922, where it meets
// the Southern Pacific, and the small flag stops of the July 1923 timetable.
'use strict';
// stops for which no shelter is on record: only the name board stands beside the track
const BARE=new Set(['Virginia','Tank Siding','Meehan','Eblis','Park Street','Opal','Cristo','Sparrow','Fourth Street','Foyle','Moulton']);
const Western={
  // the line on the ground, from the freight house at The Alameda round Willow Glen to the crossing of the main line and on to the
  // north east; metres on the grid of the loop. OpenHistoricalMap way 198748570.
  P:[[8346,24810],[8353,24539],[8359,24394],[8356,24340],[8335,24299],[8304,24266],[8275,24237],[8246,24189],[8233,24157],[8176,23995],[8158,23928],[8146,23846],[8138,23779],[8139,23720],[8152,23682],[8181,23632],[8379,23381],[8489,23247],[8602,23102],[8688,23023],[8742,22993],[8880,22935],[9280,22773],[9872,22530],[9969,22493],[10041,22472],[10097,22462],[10149,22461],[10536,22518],[10683,22545],[10764,22581],[10868,22651],[11109,22855],[11487,23175],[11870,23512],[12152,23761],[12202,23813],[12223,23874],[12218,23935],[12189,23994],[12066,24142],[11923,24320],[11857,24413],[11828,24480],[11795,24575],[11781,24678],[11796,24852],[11807,24958],[11953,25933],[11989,26175]],
  line(w){if(!w.at0||!['9','10','C1','S1','W1'].includes(w.part.key))return null;const[ox,oz]=w.at0,Q=this.P.map(p=>[p[0]-ox,p[1]-oz]),S=5;let X=[],Z=[],left=0;
    for(let i=0;i+1<Q.length;i++){const[a,b]=[Q[i],Q[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let t=left;for(;t<l;t+=S){X.push(a[0]+(b[0]-a[0])*t/l);Z.push(a[1]+(b[1]-a[1])*t/l)}left=t-l}
    for(let k=0;k<30;k++){const x=X.slice(),z=Z.slice();for(let i=1;i<X.length-1;i++){X[i]=(x[i-1]+2*x[i]+x[i+1])/4;Z[i]=(z[i-1]+2*z[i]+z[i+1])/4}}
    // the longest stretch that lies on this landscape
    const m=30;let best=[0,0],a=-1;for(let i=0;i<=X.length;i++){const ok=i<X.length&&X[i]>m&&Z[i]>m&&X[i]<w.X1-m&&Z[i]<w.Z1-m;if(ok&&a<0)a=i;if(!ok&&a>=0){if(i-a>best[1]-best[0])best=[a,i];a=-1}}
    if(best[1]-best[0]<40)return null;X=X.slice(...best);Z=Z.slice(...best);const n=X.length;let Y=X.map((x,i)=>w.h(x,Z[i]));
    // even out dips such as the creeks, which the line crosses on trestles, then smooth
    const run=(A,r,f)=>A.map((_,i)=>{let v=A[i];for(let k=Math.max(0,i-r);k<=Math.min(n-1,i+r);k++)v=f(v,A[k]);return v}),mean=(A,r)=>A.map((_,i)=>{let s=0,c=0;for(let k=Math.max(0,i-r);k<=Math.min(n-1,i+r);k++){s+=A[k];c++}return s/c});
    Y=mean(mean(run(run(Y,14,Math.max),14,Math.min),16),16).map(v=>v+.55);
    // where it meets the rails already there, both lie at one height
    const L=w.line,fix=[];let on=0;for(let i=0;i<n;i++){let d=9,y=0;if(w.s2(w.td,X[i],Z[i])<9)for(let k=0;k<L.n;k++){const q=Math.hypot(L.x[k]-X[i],L.z[k]-Z[i]);if(q<d){d=q;y=L.y[k]}}if(d<9){if(!on||d<fix[fix.length-1].d)on?fix[fix.length-1]={i,d,y}:fix.push({i,d,y});on=1}else on=0}
    this.at=fix.map(f=>f.i*S);for(const f of fix){const dy=f.y-Y[f.i];for(let i=0;i<n;i++){const u=Math.max(0,Math.abs(i-f.i)-5)/40;if(u<1)Y[i]+=dy*(1-u*u*(3-2*u))}}
    return{L:new Line({x:X,y:Y,z:Z,step:S}),depots:[],wp:1}}
};
Object.assign(World.prototype,{
  // timber trestles where the Western Pacific crosses the creeks: bents of piles every 16 feet
  westernSpans(){this.wpSpans=[];const q=this.steam.find(q=>q.wp);if(!q)return;const L=q.L,deep=s=>{const p=L.at(s);return p.y-this.h(p.x,p.z)};let runs=[],on=null;
    for(let s=10;s<L.len-10;s+=2.5){const d=deep(s)>1.9&&this.s2(this.own,L.at(s).x,L.at(s).z)>12;if(d){if(on&&s-on[1]<16)on[1]=s;else runs.push(on=[s,s])}}
    runs=runs.filter(r=>r[1]-r[0]>12);this.wpSpans=runs},
  westernWorks:SL.fn({westernWorks(){const q=this.steam.find(q=>q.wp);if(!q)return;const L=q.L,runs=this.wpSpans,g=new Geo(),wd=hex('#5a4634'),w2=hex('#6d573f'),deep=s=>{const p=L.at(s);return p.y-this.h(p.x,p.z)};for(const[a,b]of runs){for(let s=a-5;s<=b+5;s+=4.9){const p=L.at(s),h=Math.max(.6,deep(s)+.8);g.at(p.x,p.y,p.z,0,Math.atan2(p.tx,p.tz),0);g.box(3.7,.34,.34,0,-.92,0,wd);for(const x of[-1.45,-.75,0,.75,1.45]){const M=g.m;g.m=BABYLON.Matrix.RotationZ(Math.sign(x)*(Math.abs(x)>1?.12:0)).multiply(BABYLON.Matrix.Translation(x,-1.05,0)).multiply(M);g.cyl(.17,.17,h,0,-h/2,0,'y',wd,7);g.m=M}
          if(h>3){const M=g.m,t=Math.atan2(h-1.4,3);for(const e of[-1,1]){g.m=BABYLON.Matrix.RotationZ(e*t).multiply(BABYLON.Matrix.Translation(0,-1.1-h/2,e*.22)).multiply(M);g.box(Math.hypot(3,h-1.4),.22,.08,0,0,0,w2);g.m=M}}g.home()}
      sweep(g,L,a-6,b+6,3,[[-.95,-.75],[-.95,-.32],[-.55,-.32],[-.55,-.75]],wd);sweep(g,L,a-6,b+6,3,[[.55,-.75],[.55,-.32],[.95,-.32],[.95,-.75]],wd)}
    if(g.p.length){const m=g.mesh('wptrestle',this.sc,this.post),c=L.at((runs[0][0]+runs[0][1])/2);m.receiveShadows=true;m.freezeWorldMatrix()}}}.westernWorks,function*(){const q=this.steam.find(q=>q.wp);if(!q)return;const L=q.L,runs=this.wpSpans,g=new Geo(),wd=hex('#5a4634'),w2=hex('#6d573f'),deep=s=>{const p=L.at(s);return p.y-this.h(p.x,p.z)};for(const[a,b]of runs){if(SL.due())yield;{for(let s=a-5;s<=b+5;s+=4.9){if(SL.due())yield;{const p=L.at(s),h=Math.max(.6,deep(s)+.8);g.at(p.x,p.y,p.z,0,Math.atan2(p.tx,p.tz),0);g.box(3.7,.34,.34,0,-.92,0,wd);for(const x of[-1.45,-.75,0,.75,1.45]){if(SL.due())yield;{const M=g.m;g.m=BABYLON.Matrix.RotationZ(Math.sign(x)*(Math.abs(x)>1?.12:0)).multiply(BABYLON.Matrix.Translation(x,-1.05,0)).multiply(M);g.cyl(.17,.17,h,0,-h/2,0,'y',wd,7);g.m=M}}
          if(h>3){const M=g.m,t=Math.atan2(h-1.4,3);for(const e of[-1,1]){if(SL.due())yield;{g.m=BABYLON.Matrix.RotationZ(e*t).multiply(BABYLON.Matrix.Translation(0,-1.1-h/2,e*.22)).multiply(M);g.box(Math.hypot(3,h-1.4),.22,.08,0,0,0,w2);g.m=M}}}g.home()}}
      sweep(g,L,a-6,b+6,3,[[-.95,-.75],[-.95,-.32],[-.55,-.32],[-.55,-.75]],wd);sweep(g,L,a-6,b+6,3,[[.55,-.75],[.55,-.32],[.95,-.32],[.95,-.75]],wd)}}
    if(g.p.length){const m=g.mesh('wptrestle',this.sc,this.post),c=L.at((runs[0][0]+runs[0][1])/2);m.receiveShadows=true;m.freezeWorldMatrix()}}),
  // what belongs to single stops
  stops1923(){if(this.part.electric)return;const L=this.line,dep=n=>this.depots.find(q=>q.name===n);let q;
    if(q=dep('Call of the Wild')){this.siding(q.s-40,q.s+190,-q.side,[]);this.flagpole(q)}
    if(q=dep('Tank Siding'))this.siding(q.s-70,q.s+330,-q.side,[['lumber',250]]);
    if(q=dep('Meehan'))this.siding(q.s-118,q.s+118,-q.side,[]);
    if(q=dep('Olympia'))this.siding(q.s-330,q.s+300,-q.side,[['box',90],['flat',102]]);
    if(q=dep('Cristo'))this.siding(q.s-70,q.s+70,-q.side,[]);
    if(q=dep('Golf Links'))this.golfStairs(q);
    if(q=dep('Lyndon'))this.quarryBin(q)},
  flagpole(q){const L=this.line,b=L.off(q.s-7,q.side*5.2),y=this.h(b[0],b[2]),p=L.at(q.s-7),g=new Geo().at(b[0],y,b[2],0,Math.atan2(p.tx,p.tz),0);g.cyl(.05,.035,6.4,0,3,0,'y',hex('#efeadb'),7);const rd=hex('#a5372f'),wh=hex('#efe9da'),bl=hex('#2f3f66');
    for(let i=0;i<13;i++)g.box(.02,.0785,1.8,0,6.02-i*.077,.95,i%2?wh:rd);g.box(.026,.54,.76,0,5.79,.43,bl);for(let a=0;a<6;a++)for(let b=0;b<8;b++)g.box(.03,.035,.035,0,5.99-a*.08,.12+b*.09,wh);g.home().mesh('flag',this.sc,this.solid).freezeWorldMatrix()},
  golfStairs(q){const L=this.line,g=new Geo(),wd=hex('#8a7558'),p=L.at(q.s),ry=Math.atan2(p.tx,p.tz),k=q.side;let y=null;for(let l=9.2;l<46;l+=.36){const c=L.off(q.s+4,k*l),h=this.h(c[0],c[2])+.16;y=y==null?h:Math.max(Math.min(h,y+.23),y-.23);g.at(c[0],y,c[2],0,ry,0).box(.4,.06,1.5,0,0,0,wd);if(Math.round((l-9.2)/.36)%5===0)for(const e of[-.72,.72])g.box(.08,1.5,.08,0,.3,e,wd);for(const e of[-.72,.72])g.box(.42,.07,.05,0,1.02,e,wd)}g.home().mesh('stairs',this.sc,this.post).freezeWorldMatrix()},
  // the lime quarry's loading bin at Lyndon: a hopper on posts with a chute to the cars
  quarryBin(q){const L=this.line,k=q.side,s=q.s+58,c=L.off(s,k*7.4),p=L.at(s),g=new Geo(),wd=hex('#6d573f'),pl=hex('#8c7759'),gr=hex('#b9b3a4'),lo=Math.min(...[-2,2].flatMap(a=>[-2,2].map(b=>{const o=L.off(s+a,k*7.4+b);return this.h(o[0],o[2])})))-p.y;
    g.at(c[0],p.y,c[2],0,Math.atan2(p.tx,p.tz)+(k>0?0:Math.PI),0);for(const x of[-2,0,2])for(const z of[-2,0,2])g.box(.28,5.2-lo,.28,x,(5+lo)/2,z,wd);for(const y of[2.4,4.9])for(const e of[-2,0,2])g.box(4.6,.24,.24,0,y,e,wd).box(.24,.24,4.6,e,y+.02,0,wd);
    for(const e of[-1,1]){for(let i=0;i<9;i++)g.box(4.6,.31,.09,0,5.3+i*.33,e*2.25,i%2?pl:wd).box(.09,.31,4.6,e*2.25,5.3+i*.33,0,i%2?wd:pl)}g.box(4.4,.2,4.4,0,5.05,0,wd).cone(2.1,1.1,0,7.3,0,gr,gr,10);const M=g.m;g.m=BABYLON.Matrix.RotationZ(.7).multiply(BABYLON.Matrix.Translation(-3.1,4.7,0)).multiply(M);g.box(2.4,.08,1,0,0,0,hex('#5a5c5b')).box(2.4,.35,.06,0,.15,.5,wd).box(2.4,.35,.06,0,.15,-.5,wd);g.m=M;
    g.home().mesh('quarrybin',this.sc,this.wood).freezeWorldMatrix();this.noTree.push([c[0],c[2],11]);this.town_.claim?.(c[0],c[2],Math.atan2(p.tx,p.tz),[3.4,3.4],'bin')}
});
