// The streetcars of the Union Traction Company in Santa Cruz: from the Casino up Pacific Avenue, over the river, and out along the coast to Capitola.
// Route by street name: santacruztrains.com 2020/10, 2021/02 and 2021/04. On record: two tracks on Pacific Avenue, standard gauge from 1907, a pile
// viaduct along Twin Lakes beach, the end of track by the Hotel Capitola, a car every 30 minutes in winter and every 15 in summer, small one-man Birney
// cars from 1922 (No. 22 is in a photograph of about 1923 at the beach: round roof, folding door, round headlight, one pole, a wooden fender).
// Guesses: the paint (the older "yellow line" cars were yellow), the first and last car, the stops between the named ones, which house stood on which lot.
'use strict';
CARS.birney={n:7,z0:-2.42,dz:.76,x:[.55,.97],y:1.31,floor:.83,door:3.2,out:1.3,inn:2.85};
// 28 ft long on a single truck with an 8 ft wheelbase
class Birney extends Trolley{
  constructor(world){super(world,1)}
  get length(){return 8.54}
}
Object.assign(Birney.prototype,{U:-.3,E:-2.94,
  setup(){const mat=this.mat,m=this.body().mesh('car',this.sc,mat);m.alwaysSelectAsActiveMesh=true;const c=this.loco={m,len:8.54,d:1.22};this.cars.push(c);this.coaches=[c];this.kind=CARS.birney;
    this.cab={x:.12,y:2.48,z:3.36,lamp:[3,3.3]};this.nose=[2.45,4.8];this.car={x:.78,z0:-2.32,dz:.76,rows:7,sit:2.14,up:2.48};this.beam=[0,1.38,4.32];this.bulbs=[-1.9,0,1.9].map(z=>[0,3.05,z]);
    const seat=(x,z)=>{const a=Math.abs(x),e=Math.abs(z);if(e<2.68){if(a>1)return false;if(a<.27)return true;const d=((z+2.32)%.76+.76)%.76;return d>.1&&d<.42}return e<3.1?a<.27||e>2.86&&a<.82:a<.82&&e<3.52};this.room={driver:(x,z)=>Math.abs(x)<.85&&z>3.1&&z<3.62||seat(x,z),seat};
    this.stack=new BABYLON.TransformNode('stack',this.sc);this.stack.parent=m;this.stack.position.set(0,3.7,0);
    const L=(...a)=>Train.prototype.letter.call(this,m,...a,'#d09a2c','#3a2410');L('UNION TRACTION CO.',2.7,.2,1.285,2.83,0);L('22',.42,.28,1.285,1.3,0);
    this.sign(m)},
  // Mission Hill and the Water Street bluff are steeper than anything on the Capitola line: the motors pull harder uphill
  step(dt,max){const g=this.w.line.at(this.s-this.dir*7).g*this.dir;if(g>0&&this.throttle>0&&World.signs?.[this.w.part.key])this.v+=this.throttle*g*9.81*.95*dt;Trolley.prototype.step.call(this,dt,max)},
  sign(par){for(const e of[-1,1]){const p=BABYLON.MeshBuilder.CreatePlane('txt',{width:1.2,height:.2},this.sc);p.material=this.w.label((World.signs?.[this.w.part.key]||['CAPITOLA','BEACH'])[e>0?0:1],1.2,.2,'#16140f','#f2ead2');p.parent=par;p.position.set(0,2.86,e*4.325);p.rotation.y=e>0?Math.PI:0;p.isPickable=false}},
  body(){const g=new Geo(),or=hex('#d09a2c'),cr=hex('#efe0b8'),dk=hex('#6b4a16'),roof=hex('#5a5650'),wood=hex('#8a5a34'),lw=hex('#b98a55'),iron=hex('#26282a'),brass=hex('#c79a45'),ceil=hex('#e4d9bd'),ratt=hex('#c2a063'),H=1.24,S=2.72,F=.83,M=BABYLON.Matrix;
    for(const a of[-1.22,1.22])for(const x of[-.76,.76])g.cyl(.33,.33,.11,x,.33,a,'x',hex('#45494b'),16);for(const x of[-.95,.95]){g.box(.1,.22,3.4,x,.46,0,iron);for(const z of[-1.22,1.22])g.box(.16,.26,.3,x,.36,z,iron)}g.box(1.7,.24,.5,0,.5,0,iron);
    g.box(2.36,.18,8.0,0,F-.12,0,iron).box(2.42,.04,8.0,0,F-.03,0,hex('#6d543a'));for(let x=-1.05;x<1.1;x+=.15)g.box(.02,.012,7.8,x,F-.004,0,hex('#54402c'));
    for(const e of[-1,1]){const x=e*H;g.box(.05,.96,2*S,x,F+.34,0,or).box(.03,.84,2*S-.05,x-e*.04,F+.41,0,wood).box(.08,.06,2*S,x+e*.01,F+.85,0,dk).box(.1,.03,2*S,x-e*.04,F+.88,0,lw).box(.05,.36,2*S,x,2.86,0,or).box(.03,.36,2*S-.05,x-e*.04,2.86,0,lw).box(.07,.04,2*S,x+e*.01,2.67,0,dk);
      const n=7,p=2*S/n;for(let i=0;i<=n;i++)g.box(.06,.95,i%n?.07:.16,x,2.18,-S+i*p,cr).box(.03,.95,i%n?.06:.15,x-e*.042,2.18,-S+i*p,lw);for(let i=0;i<n;i++)g.box(.03,.03,p-.07,x,2.2,-S+(i+.5)*p,dk)}
    for(const e of[-1,1]){const A=[[1.2,3.68],[.86,4.08],[.43,4.26],[-.43,4.26],[-.86,4.08],[-1.2,3.68]],B=e>0?M.Identity():M.RotationY(Math.PI);
      for(let i=0;i<5;i++){const a=A[i],b=A[i+1],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,l=Math.hypot(a[0]-b[0],a[1]-b[1]),ry=Math.atan2(a[1]-b[1],a[0]-b[0]);g.m=M.RotationY(-ry).multiply(M.Translation(mx,-.3,mz)).multiply(B);
        g.box(l+.02,1.06,.05,0,1.46,0,or).box(l,.94,.03,0,1.52,-.04,wood).box(l+.03,.06,.08,0,2,0,dk).box(l+.03,.4,.05,0,3.18,0,or).box(l,.38,.03,0,3.18,-.04,lw);
        g.m=M.Translation(0,-.3,0).multiply(B);g.cyl(.034,.034,1.05,a[0],2.5,a[1],'y',cr,8);if(i===4)g.cyl(.034,.034,1.05,b[0],2.5,b[1],'y',cr,8);g.m=null}
      for(const x of[-1,1]){ // the doorway: a folding door in two leaves, pushed back against the car
        g.box(.05,.36,.98,x*1.215,2.86,e*3.2,or);for(const z of[2.78,2.86]){g.box(.36,1.86,.035,x*1.05,F+.94,e*z,or);g.box(.24,.9,.045,x*1.05,F+1.3,e*z,hex('#6f8486'))}g.cyl(.017,.017,1.4,x*1.23,1.75,e*3.62,'y',brass,8).box(.3,.04,.8,x*1.12,.46,e*3.2,hex('#54402c'))}
      g.cyl(.19,.19,.18,0,1.34,e*4.34,'z',iron,20).cyl(.16,.16,.02,0,1.34,e*4.44,'z',hex('#fff3c4'),20);g.box(1.9,.16,.14,0,.62,e*4.26,iron);
      for(let i=-5;i<=5;i++)g.box(.09,.035,.86,i*.17,.2,e*4.62,lw);g.box(1.95,.05,.07,0,.24,e*5.04,dk).box(1.95,.05,.07,0,.24,e*4.24,dk);for(const x of[-.8,.8]){g.m=M.RotationX(e*.62).multiply(M.Translation(x,.42,e*4.6));g.box(.035,.035,.9,0,0,0,iron);g.m=null} // the plank fender
      this.controls(g,e)}
    // one low curve from side to side, drawn down at the ends
    const y=q=>3.02+.36*Math.sqrt(Math.max(0,1-q*q)),n=12;for(let i=0;i<n;i++){const a=-1+2*i/n,b=a+2/n,X=v=>Math.sin(v*Math.PI/2),p=X(a),q=X(b);g.face([[p*1.36,y(p),3.6],[q*1.36,y(q),3.6],[q*1.36,y(q),-3.6],[p*1.36,y(p),-3.6]],roof,[(p+q)*.8,2,0]);g.face([[p*1.22,y(p)-.06,S],[q*1.22,y(q)-.06,S],[q*1.22,y(q)-.06,-S],[p*1.22,y(p)-.06,-S]],ceil,[0,-1,0]);
      for(const e of[-1,1]){g.face([[p*1.36,y(p),e*3.6],[q*1.36,y(q),e*3.6],[q*1.12,3.04+(y(q)-3.02)*.35,e*(4.44-Math.abs(q)*.5)],[p*1.12,3.04+(y(p)-3.02)*.35,e*(4.44-Math.abs(p)*.5)]],roof,[0,1,e*.6]);g.face([[p*1.2,y(p)-.07,e*S],[q*1.2,y(q)-.07,e*S],[q*1.1,3.03,e*(4.3-Math.abs(q)*.5)],[p*1.1,3.03,e*(4.3-Math.abs(p)*.5)]],ceil,[0,-1,0])}}
    for(let z=-2.4;z<2.5;z+=1.2)g.cyl(.09,.12,.14,.0,3.42,z,'y',iron,8);
    for(let i=0;i<7;i++){const z=-2.32+i*.76;for(const x of[-.76,.76])g.box(.84,.09,.4,x,1.26,z,ratt).box(.84,.46,.06,x,1.57,z-.24,ratt).box(.84,.04,.07,x,1.82,z-.24,wood).box(.05,.38,.32,x-Math.sign(x)*.38,1.04,z,iron).cyl(.03,.03,.12,x-Math.sign(x)*.41,1.82,z-.24,'x',brass,8)}
    for(const x of[-.34,.34]){g.cyl(.014,.014,2*S-.2,x,2.78,0,'z',brass,6);for(let z=-2.3;z<2.4;z+=.76)g.box(.02,.2,.03,x,2.68,z,hex('#5a3a22')).box(.02,.02,.13,x,2.58,z,hex('#d8cba8'))}
    for(const z of[-1.9,0,1.9])g.cyl(.1,.07,.1,0,3.24,z,'y',brass,10).blob(.07,1,0,3.16,z,hex('#fff0c0'),hex('#fff0c0'));
    g.box(.8,.06,.8,0,3.42,0,wood).cyl(.15,.19,.2,0,3.54,0,'y',iron,10);const L=4.6,a=Math.asin((WIRE-3.64)/L),zt=-Math.cos(a)*L;g.m=M.RotationX(a).multiply(M.Translation(0,3.62,0));g.cyl(.032,.02,L,0,0,-L/2,'z',iron,7);g.m=null;g.cyl(.07,.07,.05,0,WIRE-.06,zt,'x',brass,10);
    g.box(.012,WIRE-2.3,.012,.2,(WIRE+2)/2,zt-.25,hex('#c9b98f'));return g}});
// its picture on the station strip
{const sc=Sprite.car;Sprite.car=function(c){if(!window.ride?.line?.id?.match(/^(santacruz|oceancliff|laveaga|montereycar)$/))return sc.call(this,c);const o='#dca437',w='#4a5b5c',sway=this.on?Math.sin(this.p*2.6)*.3:0;c.translate(0,sway);c.beginPath();c.moveTo(0,-18);c.lineTo(-13,-25);c.lineWidth=1.3;c.strokeStyle='#f6efdc';c.stroke();if(this.on&&(this.p*1.7%3)<.22){c.beginPath();c.arc(-13,-25,2.2,0,7);c.fillStyle='#bfe6ff';c.fill()}
  this.shapes(c,[[o,-16,-14.4,32,10],['#f0e3c0',-15.4,-13.2,30.8,5],['#5a5650',-17.4,-14.4,-13,-17.4,13,-17.4,17.4,-14.4],['#2c3338',-8,-4.8,16,1.8],['#b98a55',16.5,-2.2,4,1.1]]);c.fillStyle=w;for(let i=0;i<5;i++)c.fillRect(-9.6+i*3.9,-12.6,3.1,3.9);c.fillRect(12.6,-12.6,2.8,3.9);c.fillRect(-15.4,-12.6,2.8,3.9);c.fillStyle='#8a5f14';c.fillRect(10.9,-12.8,1.2,8.2);c.fillRect(-12.1,-12.8,1.2,8.2);
  c.fillStyle='#e9b949';c.beginPath();c.arc(16.6,-7.4,1.6,0,7);c.fill();c.translate(0,-sway);for(const x of[-4.6,4.6])this.wheel(c,x,2.7,'#cfd3bd')}}
// ---- the town and the coast. Shops stood along Pacific Avenue and by the creek at Capitola
Object.assign(CORES,{'U1':[['Lower Plaza',-60,0,190],['Lower Plaza',-330,0,190],['Capitola',-60,0,95]]});
Object.assign(SITES,{'U1':[['hotel','@',-1442,-15667,{n:'CASA DEL REY',w:60,d:20,f:3,c:'#efe3c4',block:1,mission:1}],['casino','@',-1415,-15771],['hotel','@',-2020,-14600,{n:'ST. GEORGE HOTEL',w:44,d:20,f:3,c:'#eadfc6',block:1,mission:1}],
 ['hotel','@',4700,-14890,{n:'HOTEL CAPITOLA',w:58,f:3,c:'#e9dfc2'}],['bath','@',-1348,-15756],['wharf','Casino',-65,-60],['wharf','Capitola',-190,120],['carbarn','Union Depot',470,42,{n:'UNION TRACTION COMPANY'}],
 ['courthouse','@',-1925,-14570],['cityhall','@',-2150,-14690],['church','@',-2170,-14790,{n:1}],['church','@',-2110,-14950],['school','@',-2163,-15163,{n:'LAUREL SCHOOL',f:2}],['church','@',-1500,-14590,{small:1}],['school','@',-880,-13880,{n:'BRANCIFORTE SCHOOL',f:2}],['church','@',-690,-14150],['school','@',-400,-14480,{n:'GAULT SCHOOL',f:2}],
 ['hotel','@',-560,-15560,{n:'SEABRIGHT HOTEL',w:22}],['bath','@',-440,-15690],['church','Twin Lakes',150,60,{small:1}],['cottage','Woods Lagoon',-40,30],['shelterpalms','Twin Lakes',-20,40],['ranch','Del Mar',420,-70],['ranch','Opal',-900,-80],['ranch','Opal',-350,-70],['cottage','Opal',230,34],['cottage','Opal',290,-30],
 ['rispin','@',4174,-14055],['church','@',4760,-14690,{small:1}]]});

// ---- sand below the Casino and along Twin Lakes beach, the boardwalk, and pavement with sidewalks on Pacific Avenue
{const W0=World.prototype,U=w=>w.part.key==='U1',SCB=w=>w.part.key==='3'||w.part===PARTS[1],B=[[-1780,-15870],[-1757,-15879],[-1663,-15848],[-1573,-15804],[-1482,-15762],[-1387,-15730],[-1289,-15713],[-1093,-15683],[-900,-15650],[-780,-15590]];
const sand=(w,x,z)=>{const X=x+w.d.dx,Z=z+w.d.dz;let d=0;if(X>-1780&&X<-790){let i=1;while(B[i][0]<X)i++;const[a,b]=[B[i-1],B[i]];d=b[1]+(a[1]-b[1])*(b[0]-X)/(b[0]-a[0])-19-Z}else if(X>40&&X<720)d=-15715-(X-130)*.518-Z;return d>0&&Z>-16400?clamp(d/9,0,1)*clamp((8-w.h(x,z))/1.5,0,1):0};
const gr=W0.ground;W0.ground=function(x,z,far){const q=gr.call(this,x,z,far);if(U(this)||this.part.key==='U2'||SCB(this)){const k=sand(this,x,z);if(k>0){const m=.95+.16*noise(x/11,z/11),c=mix([q[0],q[1],q[2]],hex(this.h(x,z)<.9?'#a3946f':'#d6c59b').map(v=>v*m),k);q[0]=c[0];q[1]=c[1];q[2]=c[2];if(k>.4)this.turf=0}}return q};
const crossings=w=>{const L=w.line,o=[];for(const r of w.townData?.roads||[])if(r.k==='street'){let b=1e9,k=-1;for(const p of r.p)for(let i=190;i<440&&i<L.n;i++){const d=(L.x[i]-p[0])**2+(L.z[i]-p[1])**2;if(d<b){b=d;k=i}}if(b<140)o.push(k*L.st)}return o};
// Pacific Avenue: level from shop front to shop front, with the shops facing the cars; no trees on open sand
const gd=Town.prototype.grade;Town.prototype.grade=SL.fn(function(){gd.call(this);const w=this.w;if(!U(w))return;const L=w.line;for(let s=980;s<=2130;s+=5){const p=L.at(s);this.node(p.x,p.z,23,(i,d)=>{const y=p.y-(d<13.4?.24:.02);if(w.H[i]>y&&w.H[i]<y+1.6)w.H[i]=y})}},function*(){(yield*SL.f(gd,this,[]));const w=this.w;if(!U(w))return;const L=w.line;for(let s=980;s<=2130;s+=5){if(SL.due())yield;{const p=L.at(s);if(SL.due())yield;this.node(p.x,p.z,23,(i,d)=>{const y=p.y-(d<13.4?.24:.02);if(w.H[i]>y&&w.H[i]<y+1.6)w.H[i]=y})}}});
const cr=W0.coreRows;W0.coreRows=SL.fn(function(){if(U(this)){const L=this.line,G=crossings(this);for(const e of[-1,1])for(let s=1150;s<2130;s+=8.35){if(G.some(q=>Math.abs(q-s)<11)||hash(s|0,e+7)<(s<1500?.55:.06))continue;const p=L.off(s,e>0?18.9:-20.9),t=L.at(s);this.town_.shop(p[0],p[2],Math.atan2(-e*t.tz,e*t.tx))}
  }if(U(this)||SCB(this)){const{nx,nz,cell:c}=this.d;for(let j=0;j<nz;j+=2)for(let i=0;i<nx;i+=2)if(sand(this,i*c,j*c)>.05)this.noTree.push([i*c,j*c,11])}return cr.call(this)},function*(){if(U(this)){const L=this.line,G=crossings(this);for(const e of[-1,1]){if(SL.due())yield;for(let s=1150;s<2130;s+=8.35){if(SL.due())yield;{if(G.some(q=>Math.abs(q-s)<11)||hash(s|0,e+7)<(s<1500?.55:.06))continue;const p=L.off(s,e>0?18.9:-20.9),t=L.at(s);this.town_.shop(p[0],p[2],Math.atan2(-e*t.tz,e*t.tx))}}}
  }if(U(this)||SCB(this)){const{nx,nz,cell:c}=this.d;for(let j=0;j<nz;j+=2){if(SL.due())yield;for(let i=0;i<nx;i+=2){if(SL.due())yield;if(sand(this,i*c,j*c)>.05)this.noTree.push([i*c,j*c,11])}}}return (yield*SL.f(cr,this,[]))});
const tk=W0.track;W0.track=SL.fn(function(){tk.call(this);if(!U(this))return;const L=this.line,pave=hex('#8d897f'),kerb=hex('#aaa69c'),walk=hex('#bdb8ab'),deck=hex('#a58d6c'),dk=hex('#6b563f'),gaps=[];
  gaps.push(...crossings(this));
  for(let a=980;a<2130;a+=200){const b=Math.min(a+200,2130),p=new Geo(),w=new Geo();sweep(p,L,a,b,5,[[-7.2,-.13],[-1.8,-.035],[1.8,-.035],[7.2,-.13]],pave);if(b<=1980)for(const e of[-1,1]){let s=a;const run=(u,v)=>{if(v-u<2)return;const P=[[e*7.2,-.3],[e*7.2,.04],[e*7.45,.045],[e*(e>0?11.2:13.2),.08],[e*(e>0?11.3:13.3),-.6]];sweep(w,L,u,v,5,e>0?P:P.reverse(),e>0?[kerb,kerb,walk,walk]:[walk,walk,kerb,kerb])};for(const q of gaps.filter(q=>q>a-6&&q<b+6).sort((x,y)=>x-y)){run(s,Math.min(b,Math.max(s,q-5.5)));s=Math.max(s,q+5.5)}run(s,b)}
    const ms=[p.mesh('ballast',this.sc,this.stone)];if(w.p.length)ms.push(w.mesh('walk',this.sc,this.solid));ms.forEach(m=>m.receiveShadows=true);this.groups.push({s:(a+b)/2,r:1500,ms})}
  const g=new Geo();sweep(g,L,12,640,5,[[-72.1,-1.6],[-72,.12],[-65,.12],[-64.9,-1.6]],[dk,deck,dk]);for(let s=14;s<638;s+=3){const q=L.off(s,-71.8),t=L.at(s);g.box(.1,1,.1,q[0],t.y+.6,q[2],[.93,.9,.82])}for(let s=14;s<635;s+=3){const a=L.off(s,-71.8),b=L.off(s+3,-71.8),l=Math.hypot(b[0]-a[0],b[2]-a[2]);g.at((a[0]+b[0])/2,(L.at(s).y+L.at(s+3).y)/2+1.08,(a[2]+b[2])/2,0,Math.atan2(b[0]-a[0],b[2]-a[2]),0).box(.09,.07,l,0,0,0,[.93,.9,.82]);g.m=null}
  const m=g.mesh('boardwalk',this.sc,this.wood);m.receiveShadows=true;this.groups.push({s:320,r:1500,ms:[m]})},function*(){(yield*SL.f(tk,this,[]));if(!U(this))return;const L=this.line,pave=hex('#8d897f'),kerb=hex('#aaa69c'),walk=hex('#bdb8ab'),deck=hex('#a58d6c'),dk=hex('#6b563f'),gaps=[];
  gaps.push(...crossings(this));
  for(let a=980;a<2130;a+=200){if(SL.due())yield;{const b=Math.min(a+200,2130),p=new Geo(),w=new Geo();sweep(p,L,a,b,5,[[-7.2,-.13],[-1.8,-.035],[1.8,-.035],[7.2,-.13]],pave);if(b<=1980)for(const e of[-1,1]){if(SL.due())yield;{let s=a;const run=(u,v)=>{if(v-u<2)return;const P=[[e*7.2,-.3],[e*7.2,.04],[e*7.45,.045],[e*(e>0?11.2:13.2),.08],[e*(e>0?11.3:13.3),-.6]];sweep(w,L,u,v,5,e>0?P:P.reverse(),e>0?[kerb,kerb,walk,walk]:[walk,walk,kerb,kerb])};for(const q of gaps.filter(q=>q>a-6&&q<b+6).sort((x,y)=>x-y)){if(SL.due())yield;{run(s,Math.min(b,Math.max(s,q-5.5)));s=Math.max(s,q+5.5)}}run(s,b)}}
    const ms=[p.mesh('ballast',this.sc,this.stone)];if(w.p.length)ms.push(w.mesh('walk',this.sc,this.solid));ms.forEach(m=>m.receiveShadows=true);this.groups.push({s:(a+b)/2,r:1500,ms})}}
  const g=new Geo();sweep(g,L,12,640,5,[[-72.1,-1.6],[-72,.12],[-65,.12],[-64.9,-1.6]],[dk,deck,dk]);for(let s=14;s<638;s+=3){if(SL.due())yield;{const q=L.off(s,-71.8),t=L.at(s);g.box(.1,1,.1,q[0],t.y+.6,q[2],[.93,.9,.82])}}for(let s=14;s<635;s+=3){if(SL.due())yield;{const a=L.off(s,-71.8),b=L.off(s+3,-71.8),l=Math.hypot(b[0]-a[0],b[2]-a[2]);g.at((a[0]+b[0])/2,(L.at(s).y+L.at(s+3).y)/2+1.08,(a[2]+b[2])/2,0,Math.atan2(b[0]-a[0],b[2]-a[2]),0).box(.09,.07,l,0,0,0,[.93,.9,.82]);g.m=null}}
  const m=g.mesh('boardwalk',this.sc,this.wood);m.receiveShadows=true;this.groups.push({s:320,r:1500,ms:[m]})});
}
