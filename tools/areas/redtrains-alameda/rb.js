// The Southern Pacific's red electric trains: the Seventh Street line from Oakland Pier by West Oakland, Fruitvale and Melrose to Dutton Avenue in San Leandro, August 1923.
// On record: the route and the shoreline (survey of 1915), steel cars of 1911 by American Car and Foundry, 72 ft 10 in long and 10 ft 4 in wide with 116 seats three and two abreast,
// sliding gates at the end platforms, round end windows, arc headlights on the roof, 1200 volts taken from the wire by a pantograph, poles between the two tracks, cherry red paint.
// Guesses: the inside of the cars, the train shed's shape and inside tracks (its outline is on the survey), stops between the known stations, shapes and colors of buildings, which shop held what.
'use strict';
{const{S0,inP}=World.cab,W0=World.prototype,RB=w=>/^RB\d$/.test(w.part.key),PT=k=>PARTS.find(p=>p.key===k),dark=hex('#28343a'),W=hex('#efece2'),gy=hex('#b8b3a8'),slate=hex('#545a5c'),brick=hex('#8d4a38'),tin=hex('#8f9694'),iron=hex('#2b2e30'),wood=hex('#8a7a62'),plank=hex('#8d8371'),
 GAP=4.4,HL=11.1,HW2=1.575,F0=1.27,CP=22.5,TK=7.75,ROW={z0:-8.8,dz:.8,n:23};
// ---- the car
const RED=hex('#94281f'),DR=hex('#6b1a16'),RF=hex('#57524c'),MAH=hex('#6f3d24'),CEI=hex('#e8e0c8'),CANE=hex('#c2a063'),BR=hex('#c79a45');
function carGeo(){const g=new Geo(),S=9.25,p=2*S/23;for(const z of[TK,-TK])Train.prototype.truck.call(null,g,z,.44);
  g.box(3.0,.3,2*HL-.5,0,1.06,0,iron).box(3.02,.05,2*HL-.2,0,1.24,0,hex('#6d543a'));for(let x=-1.4;x<1.45;x+=.2)g.box(.02,.012,2*HL-.4,x,1.268,0,hex('#4c4136'));
  g.box(.6,.5,2.6,-.95,.66,-.6,iron).box(.5,.5,1.7,1,.66,1.2,hex('#33363a')).cyl(.24,.24,2.1,.6,.66,-1.6,'z',iron,12).box(.55,.42,1.2,-.9,.7,2.6,hex('#33363a'));
  for(const e of[-1,1]){const x=e*HW2; // sides of riveted steel plate, a window for every row
    g.box(.05,1.05,2*S,x,1.72,0,RED).box(.03,.92,2*S-.05,x-e*.045,1.75,0,MAH).box(.05,.42,2*S,x,3.42,0,RED).box(.03,.4,2*S-.05,x-e*.045,3.42,0,MAH).box(.09,.07,2*S,x+e*.012,2.27,0,DR).box(.12,.035,2*S,x-e*.05,2.29,0,MAH).box(.07,.05,2*HL-.3,x+e*.012,3.63,0,DR).box(.07,.04,2*S,x+e*.01,3.2,0,DR).box(.07,.14,2*S,x+e*.005,1.16,0,DR);
    for(let i=0;i<=23;i++){const z=-S+i*p;g.box(.055,.95,i%23?.12:.2,x,2.74,z,RED).box(.03,.95,i%23?.1:.18,x-e*.045,2.74,z,MAH);if(i%2)g.box(.012,1,.05,x+e*.03,1.72,z,DR)}
    for(let i=0;i<23;i++){const z=-S+(i+.5)*p;g.box(.03,.035,p-.12,x,2.82,z,DR)}
    // end platforms: an open doorway with its folding gate drawn back, steps, grab irons
    for(const f of[-1,1]){g.box(.05,.42,HL-S-.2,x,3.42,f*(S+HL)/2,RED).box(.05,2.05,.42,x,2.22,f*(HL-.24),RED);const zc=f*10.02;for(let i=0;i<5;i++)g.box(.02,1.5,.014,x-e*.03,2.02,f*(9.42+i*.045),iron);g.cyl(.018,.018,1.45,x+e*.03,2.1,f*9.36,'y',BR,7).cyl(.018,.018,1.45,x+e*.03,2.1,f*10.7,'y',BR,7);
      g.box(.34,.05,1.18,e*1.42,.84,zc,hex('#4c4136')).box(.3,.05,1.18,e*1.6,.46,zc,hex('#4c4136'));for(const q of[-.6,.6])g.box(.42,.82,.03,e*1.5,.82,zc+q,iron)}}
  for(const e of[-1,1]){const z=e*HL; // a flat end: a door in the middle and a round window on each side of it
    const M=g.m;g.m=e>0?null:BABYLON.Matrix.RotationY(Math.PI);const Z=HL-.03;
    for(const u of[-1,1]){const x0=.40,x1=1.55,xc=.98,yc=2.72,r=.37,N=22,P=[];for(const[face,zz,c]of[[1,Z+.025,RED],[-1,Z-.025,MAH]]){for(let i=0;i<N;i++){const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,q=t=>{const X=Math.cos(t),Y=Math.sin(t),k=Math.min(X>0?(x1-xc)/X:X<0?(x0-xc)/X:9,Y>0?(3.62-yc)/Y:Y<0?(1.2-yc)/Y:9);return[u*(xc+X*k),yc+Y*k,zz]},w=t=>[u*(xc+Math.cos(t)*r),yc+Math.sin(t)*r,zz];g.face([w(a),w(b),q(b),q(a)],c,[0,0,face])}
        // the square corners the rays leave out
        for(const[X,Y]of[[x1,3.62],[x0,3.62],[x0,1.2],[x1,1.2]]){const t=Math.atan2(Y-yc,X-xc),i=Math.floor((t<0?t+Math.PI*2:t)/(Math.PI*2/N)),a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,q=t=>{const X=Math.cos(t),Y=Math.sin(t),k=Math.min(X>0?(x1-xc)/X:X<0?(x0-xc)/X:9,Y>0?(3.62-yc)/Y:Y<0?(1.2-yc)/Y:9);return[u*(xc+X*k),yc+Y*k,zz]};g.face([q(a),q(b),[u*X,Y,zz],[u*X,Y,zz]],c,[0,0,face])}}
      for(let i=0;i<N;i++){const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,w=(t,R,k)=>[u*(xc+Math.cos(t)*R),yc+Math.sin(t)*R,Z+k];g.face([w(a,r,.05),w(b,r,.05),w(b,r+.05,.05),w(a,r+.05,.05)],BR,[0,0,1]);g.face([w(a,r,.05),w(b,r,.05),w(b,r,-.03),w(a,r,-.03)],DR,[-Math.cos(a)*u,-Math.sin(a),0])}
      g.cyl(.02,.02,1.4,u*.36,2.05,Z+.06,'y',BR,6).box(.04,2.42,.09,u*.385,2.41,Z,DR)}
    g.box(.74,1.1,.05,0,1.78,Z-.02,RED).box(.7,1,.03,0,1.8,Z-.06,MAH).box(.74,.42,.05,0,3.43,Z,RED).box(.07,.95,.05,-.34,2.76,Z-.02,RED).box(.07,.95,.05,.34,2.76,Z-.02,RED).box(.74,.04,.06,0,2.3,Z-.02,DR);
    g.box(2.9,.28,.2,0,1.02,HL,DR).box(.34,.24,.62,0,.92,HL+.16,iron);for(let i=-3;i<=3;i++)g.box(.05,.5,.05,i*.36,.6,HL-.05,iron);g.box(2.3,.06,.08,0,.36,HL-.05,iron);
    // the arc lamp on the roof
    g.box(.5,.1,.5,0,4.16,HL-.55,iron).cyl(.25,.25,.42,0,4.42,HL-.5,'z',iron,18).cyl(.215,.215,.03,0,4.42,HL-.28,'z',hex('#fff3c4'),18);
    // wall between platform and seats, its door open
    for(const x of[-.86,1.0])g.box(x<0?1.3:1.02,1.1,.05,x<0?-.88:1.0,1.82,S,MAH);for(const x of[-1.5,-.86,-.24,.5,1.0,1.5])g.box(.07,1,.05,x,2.75,S,MAH);g.box(3.05,.42,.05,0,3.42,S,MAH);g.m=M;
    T.controls.call({U:.15,E:3.82},g,e)}
  // a plain arched roof with a row of ventilators
  const y=q=>3.62+.5*Math.sqrt(Math.max(0,1-q*q)),n=12;for(let i=0;i<n;i++){const a=-1+2*i/n,b=a+2/n;for(const[A,B]of[[HL,-HL]]){g.face([[a*1.66,y(a),A],[b*1.66,y(b),A],[b*1.66,y(b),B],[a*1.66,y(a),B]],RF,[(a+b)*.8,1.6,0]);g.face([[a*1.53,y(a)-.06,A-.04],[b*1.53,y(b)-.06,A-.04],[b*1.53,y(b)-.06,B+.04],[a*1.53,y(a)-.06,B+.04]],CEI,[0,-1,0])}
    for(const e of[-1,1])g.face([[a*1.66,y(a),e*HL],[b*1.66,y(b),e*HL],[b*1.6,3.6,e*HL],[a*1.6,3.6,e*HL]],RED,[0,0,e])}
  for(const e of[-1,1])for(let i=0;i<8;i++)g.box(.34,.16,.5,e*.95,4.12,-7.7+i*2.2,RF);g.box(.5,.05,18,0,4.15,0,hex('#6d543a'));
  // seats for three on the left and for two on the right, woven cane, with backs that swing over
  for(let i=0;i<ROW.n;i++){const z=ROW.z0+i*ROW.dz+.02;for(const[x,w]of[[-.82,1.2],[.95,1.02]]){g.box(w,.1,.42,x,1.72,z,CANE).box(w,.5,.07,x,2.04,z-.25,CANE).box(w,.04,.08,x,2.31,z-.25,MAH);for(const q of[-.4,.4])g.box(.06,.42,.34,x+q*w,1.48,z,iron);g.cyl(.03,.03,.12,x-Math.sign(x)*(w/2+.01),2.31,z-.25,'x',BR,7)}}
  for(const x of[-.3,.52]){g.cyl(.014,.014,2*S-.3,x,3.36,0,'z',BR,6);for(let z=-8.6;z<8.8;z+=.8)g.box(.02,.2,.03,x,3.26,z,hex('#5a3a22')).box(.02,.02,.13,x,3.16,z,hex('#d8cba8'))}
  for(const e of[-1,1]){g.box(.3,.03,2*S-.2,e*1.36,3.2,0,BR);for(let z=-8;z<8.5;z+=1.6)g.box(.28,.12,.03,e*1.38,3.12,z,BR)}
  for(const z of BULB)g.cyl(.12,.08,.1,.1,4.0,z,'y',BR,10).blob(.085,1,.1,3.9,z,hex('#fff0c0'),hex('#fff0c0'));return g}
const T=Trolley.prototype,BULB=[-10.1,-8,-5.4,-2.8,0,2.8,5.4,8,10.1];
// the pantograph: a folding frame of tubes that a roller holds up against the wire
function panGeo(){const g=new Geo(),y0=4.3,y1=WIRE-.05,ym=(y0+y1)/2+.05,b=hex('#3d4144');for(const x of[-.55,.55]){g.box(.08,.08,2.2,x,y0-.02,0,b);for(const z of[-.95,.95])g.cyl(.09,.11,.2,x,y0-.14,z,'y',hex('#7a4030'),8)}
  const bar=(a,c)=>{g.spar(a,c,.022,.018,b,6)};for(const x of[-.55,.55])for(const e of[-1,1]){bar([x,y0,e*.35],[x*.92,ym,e*1.02]);bar([x*.92,ym,e*1.02],[x*.8,y1-.07,e*.1])}for(const e of[-1,1]){bar([-.5,ym,e*1.02],[.5,ym,e*1.02]);bar([-.55,y0,e*.35],[.5,ym,e*1.02])}
  g.cyl(.055,.055,1.1,0,y1-.03,0,'x',hex('#9c8a5a'),10);for(const e of[-1,1])g.spar([e*.55,y1-.03,0],[e*.78,y1-.16,0],.03,.015,b,6);return g}
const DEST=k=>/[456]$/.test(k)?['ENCINAL AVE.','ALAMEDA PIER']:k==='RB7'?['FRUITVALE','ALAMEDA PIER']:['DUTTON AVE.','OAKLAND PIER'],SG=['#7d2019','#e8c870'],plate=(w,m,no,A)=>{const f={w,sc:w.sc},L=(...a)=>Train.prototype.letter.call(f,m,...a,...SG);L('SOUTHERN PACIFIC',5.4,.27,HW2+.035,3.42,0);L(no,.8,.3,HW2+.035,1.72,0);
  for(const e of[-1,1]){const p=BABYLON.MeshBuilder.CreatePlane('txt',{width:.66,height:.2},w.sc);p.material=w.label(DEST(w.part.key)[e*A>0?0:1],.66,.2,'#16140f','#f2ead2');p.parent=m;p.position.set(0,3.43,e*(HL+.012));p.rotation.y=e>0?Math.PI:0;p.isPickable=false}};
window.RedTrain=class RedTrain extends Trolley{constructor(w){super(w,1)}
  setup(){this.U=.15;this.E=3.82;const g=carGeo(),m0=g.mesh('car',this.sc,this.mat),pan=panGeo().mesh('car',this.sc,this.mat);this.coaches=['358','412','347'].map((no,i)=>{const m=i?twin(m0,'car',this.sc,this.mat):m0;m.alwaysSelectAsActiveMesh=true;plate(this.w,m,no,1);if(i!==1){const p=i?twin(pan,'car',this.sc,this.mat):pan;p.parent=m;p.position.z=i?-5:5;p.isPickable=false;p.alwaysSelectAsActiveMesh=true}return{m,len:2*HL,d:TK}});this.cars.push(...this.coaches);this.loco=this.coaches[0];const m=this.loco.m;
    this.kind={n:ROW.n,z0:ROW.z0,dz:ROW.dz,x:[.68,1.16],y:1.77,floor:F0,door:10.02,out:1.62,inn:8.9};
    this.cab={x:.97,y:2.8,z:10.5,lamp:[3.5,10]};this.perch={x:.97,z:10.5};this.nose=[2.9,HL+.6];this.car={x:.86,z0:ROW.z0+.02,dz:ROW.dz,rows:ROW.n,sit:2.6,up:2.95};this.beam=[0,4.42,HL];this.bulbs=BULB.map(z=>[.1,3.9,z]);
    const seat=(x,z)=>{const e=Math.abs(z);if(e<9.15){if(Math.abs(x)>1.3)return false;if(x>-.16&&x<.4)return true;const d=((z-ROW.z0)%ROW.dz+ROW.dz)%ROW.dz;return d>.12&&d<.45}return e<9.4?x>-.16&&x<.4:Math.abs(x)<1.25&&e<10.62};this.room={driver:(x,z)=>Math.abs(x)<1.25&&z>9.45&&z<10.66||seat(x,z),seat};
    this.stack=new BABYLON.TransformNode('stack',this.sc);this.stack.parent=m;this.stack.position.set(0,4.4,-1)}
  get length(){return 2*CP+2*HL}
  // each car stands on its own two trucks, so a long train bends through the curves
  place(){const D=this.dir??=1,w=this.w;this.coaches.forEach((c,i)=>pose(c,this.s-D*(HL+i*CP),D,s=>w.rail(s,D)))}
  // two or more cars start together with four motors to each motor car: smooth, and quick for their weight
  step(dt,max){super.step(dt,max)}};
const pose=(c,m,D,at)=>{const a=at(m+D*TK),b=at(m-D*TK),dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z;c.s=m;c.m.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);c.m.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0)};
(World.smallCar??={}).red=window.RedTrain;
{const lt=Lamps.prototype.train;Lamps.prototype.train=function(t){lt.call(this,t);if(t instanceof RedTrain)for(const c of t.coaches.slice(1))this.mesh(t.bulbs.map(b=>[...b,1.5,.75,.55,.3,0]),c.m)}}
// ---- the trains met on the other track, two cars each and full of people
class RedMet extends World.Oncoming{constructor(w){const o=w.gripCar;w.gripCar={others:()=>{const g=carGeo(),R=rng(31),cl=['#3a4152','#5b4a3c','#7b2f33','#cfc7b2','#4d5a4a','#2c2c30','#8d7c62'].map(hex),sk=hex('#c99a78');
      for(let i=0;i<ROW.n;i++)for(const x of[-1.2,-.82,-.42,.7,1.16])if(R()<.4){const c=cl[R()*7|0],h=cl[R()*7|0],z=ROW.z0+i*ROW.dz;g.box(.36,.56,.24,x,2.06,z,c).blob(.115,1.15,x,2.5,z,sk,sk).cyl(.17,.17,.02,x,2.58,z,'y',h,8).cyl(.11,.1,.1,x,2.63,z,'y',h,8)}
      const mt=w.mat('car2',{specularColor:new BABYLON.Color3(.22,.2,.18),specularPower:40}),m0=g.mesh('car2',w.sc,mt),pn=panGeo().mesh('car2',w.sc,mt);let k=0;return[['331','405'],['366','419']].map(N=>({s:0,w:0,cars:N.map((no,j)=>{const m=k?twin(m0,'car2',w.sc,mt):m0;m.isPickable=false;plate(w,m,no,1);if(!j){const p=k?twin(pn,'car2',w.sc,mt):pn;p.parent=m;p.position.z=5;p.isPickable=false}k++;return{m}})}))}};super(w);w.gripCar=o}
  put(c,d){const w=this.w,L=w.line,k=-d;c.cars.forEach((q,i)=>pose(q,clamp(c.s-k*i*CP,TK+.5,L.len-TK-.5),k,s=>w.rail(clamp(s,0,L.len-.1),k)))}
  step(p){super.step(p)}}
const up=Town.prototype.update;Town.prototype.update=function(p){up.call(this,p);const w=this.w;if(RB(w)&&w.gripCar)(w.two??=new RedMet(w)).step(p)};
{const sc=Sprite.car;Sprite.car=function(c){if(!/^red(seventh|alameda|fruitvale)$/.test(window.ride?.line?.id))return sc.call(this,c);const m='#94281f';this.shapes(c,[[m,-27,-5.6,54,2.4],[m,-27,-16.6,54,2.4],['#57524c',-27.6,-18.4,55.2,1.9],[m,-27,-15,3,10],[m,24,-15,3,10]]);c.fillStyle=m;c.fillRect(-23,-9.4,46,4);for(let i=0;i<=11;i++)c.fillRect(-23+i*4.1,-15,1,6);c.strokeStyle='#33302c';c.lineWidth=.8;c.beginPath();c.moveTo(8,-18.4);c.lineTo(5,-21.6);c.lineTo(9,-25);c.lineTo(13,-21.6);c.lineTo(10,-18.4);c.stroke();for(const x of[-20,-14,14,20])this.wheel(c,x,2,'#cfd3bd')}}
// ---- the wires: steel poles between the tracks with an arm to each side, a carrying cable and under it the wire for the pantographs
const wl=W0.wlat;W0.wlat=function(s){return RB(this)?this.laneAt(s)/2||-GAP/2:wl.call(this,s)};
const ov=W0.overhead;W0.overhead=function(){if(!RB(this)||!this.lane)return ov.call(this);const L=this.line,ir=hex('#3a423e'),w=this,shed={RB1:290,RB4:215}[this.part.key]||0,X=[];for(const r of this.townData?.roads||[]){let b=150,k=-1;for(const p of r.p)for(let i=0;i<L.n;i+=2){const d=(L.x[i]-p[0])**2+(L.z[i]-p[1])**2;if(d<b){b=d;k=i}}if(k>=0)X.push([k*L.st,(r.w||8)/2+2.2])}
  const P=[],M=[],g=new Geo().cyl(.15,.11,7.4,0,3.3,0,'y',ir,9).cyl(.24,.22,.7,0,.2,0,'y',ir,9);for(const e of[-1,1])g.spar([0,6.62,0],[e*2.5,6.62,0],.035,.03,ir,6).spar([0,7.0,0],[e*1.9,6.64,0],.014,.014,ir,4).cyl(.05,.05,.14,e*2.2,6.72,0,'y',hex('#7a4030'),6);
  let s=shed||22;const S=[];while(s<L.len-6){let q=s;for(let t=0;t<9;t++){const o=X.find(o=>Math.abs(o[0]-q)<o[1]);if(!o)break;q=o[0]-o[1]-.3-(t>3?6:0);if(q<(S[S.length-1]??-99)+14){q=o[0]+o[1]+.3}}S.push(q);s=q+45}this.poleS=S;
  for(const s of S){const p=L.at(s),q=L.off(s,this.wlat(s));P.push([s,...BABYLON.Matrix.RotationY(Math.atan2(p.tx,p.tz)).multiply(BABYLON.Matrix.Translation(q[0],p.y,q[2])).asArray()])}
  for(let a=0;a<L.len;a+=600){const Q=P.filter(o=>o[0]>=a&&o[0]<a+600);if(!Q.length)continue;const m=g.mesh('poles',this.sc,this.solid);this.inst(m,Q.flatMap(o=>o.slice(1)));this.groups.push({s:a+300,r:1500,ms:[m]})}
  const lines=(n,l,c,al)=>{const m=BABYLON.MeshBuilder.CreateLineSystem(n,{lines:l},this.sc);m.color=new BABYLON.Color3(...c);m.alpha=al;m.isPickable=false;m.freezeWorldMatrix()},at=(s,k)=>{const p=L.at(s),v=k?w.laneAt(s):0;return[p.x+p.tz*v,p.y,p.z-p.tx*v]},WI=[],CA=[],HG=[],E=[shed?6:1,...S,L.len-1];
  for(const k of[0,1])for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i],n=Math.max(2,Math.ceil((b-a)/7.5)),c=[],l=[];for(let j=0;j<=n;j++){const t=j/n,p=at(a+(b-a)*t,k),sg=WIRE+.85-1.9*t*(1-t)*Math.min(1,((b-a)/45)**2);l.push(V(p[0],p[1]+WIRE+.03,p[2]));c.push(V(p[0],p[1]+sg,p[2]));if(j&&j<n)HG.push([V(p[0],p[1]+WIRE+.03,p[2]),V(p[0],p[1]+sg,p[2])])}WI.push(l);CA.push(c)}
  for(const k of[0,1])for(let a=0;a<L.len;a+=400){const G=new Geo(),K=k?{at:s=>{const p=L.at(s),v=w.laneAt(s);return{x:p.x+p.tz*v,y:p.y,z:p.z-p.tx*v,tx:p.tx,tz:p.tz,g:p.g}}}:L;sweep(G,K,a,Math.min(a+400,L.len-.1),6,[[-.012,WIRE],[.012,WIRE],[.012,WIRE+.022],[-.012,WIRE+.022]],[.2,.15,.12]);this.groups.push({s:a+200,r:260,ms:[G.mesh('contact',this.sc,this.solid)]})}
  lines('wire',WI,[.16,.13,.11],.85);lines('wires',CA,[.18,.17,.16],.8);lines('spans',HG,[.2,.2,.2],.45);
  this.top2=n=>{const s=S.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,1e9),q=L.off(clamp(s,0,L.len-1),this.wlat(clamp(s,0,L.len-1))),p=L.at(clamp(s,0,L.len-1));return{q,p,y:p.y+7}}};
// ---- the land
const oc=W0.ocean;W0.ocean=function(){oc.call(this);if(RB(this)&&this.sea){this.sea.unfreezeWorldMatrix();this.sea.position.z=this.Z1/2;this.sea.freezeWorldMatrix()}};
for(const k of['RB1','RB2','RB3','RB4','RB5','RB6','RB7'])if(PT(k))PT(k).beyond=(x,z,y,n)=>y<1.2?[0,0,-1]:y>70?(n>.8?[1,2,.35]:[0,3,.1]):[16,0,0];
// the ferries of 1923: the railroad's boats from both its piers, the Key Route's from its own, the Western Pacific's, and the boats that carried automobiles
World.fleets.eastbay={keys:['RB1','RB4'],way:[
  ['ferry',[[-29830,77722],[-30300,77650],[-32500,77000],[-34900,76330]],6.6,.02,{b:1,L:83}],['ferry',[[-29830,77698],[-30300,77600],[-32500,76900],[-34900,76330]],6.6,.55,{b:1,L:80}],['ferry',[[-29905,76354],[-30400,76420],[-32500,76400],[-34900,76330]],6.6,.4,{b:1}],['ferry',[[-29899,76380],[-30400,76440],[-32500,76420],[-34900,76330]],6.6,.92,{b:1,L:83}],
  ['ferry',[[-29790,76730],[-30400,76720],[-32700,76600],[-34950,76330]],6,.8,{b:1,L:70}],['ferry',[[-31330,78560],[-32100,78100],[-33300,77300],[-34850,76450]],7.2,.15,{b:1,L:57}],['ferry',[[-31330,78560],[-32100,78100],[-33300,77300],[-34850,76450]],7.2,.7,{b:1,L:57}],
  ['freighter',[[-33800,81500],[-33600,79200],[-33300,77500],[-33500,75000],[-32800,72500]],4,.4,{b:2,c:hex('#4a4f50')}],['schooner',[[-31500,75500],[-30300,75720],[-28500,75560],[-27200,75750]],2.2,.2,{b:2,up:1}],['schooner',[[-33000,80600],[-32800,78700],[-33200,76000]],2.6,.6,{b:2,up:1,c:hex('#4a5a50')}],['scow',[[-30700,75900],[-29900,75750],[-28600,75560],[-26900,76150]],1.8,.6,{b:2,up:1}],
  ['tug',[[-31000,77200],[-30100,77100],[-29200,77050]],3.2,.4,{b:2}],['riverboat',[[-34700,76900],[-33700,78700],[-33200,81700]],5,.3,{b:2}],['monterey',[[-30600,76600],[-30200,77250],[-31200,78100]],2.6,.5,{b:2}],['felucca',[[-29900,78150],[-29200,78350],[-30300,78900]],1.8,.3,{b:2,up:1}]],
 lie:[['ferry',-29836,77743,-93,{L:78}],['freighter',-31800,75600,60,{f:hex('#8f8a7f')}],['schooner',-30100,79300,20,{}],['scow',-28730,77290,95,{}],['tug',-28650,77268,100,{}],['freighter',-26560,75640,96,{c:hex('#5a3a34')}],['schooner',-26150,75690,92,{}],['schooner',-25800,75760,80,{c:hex('#4a5a50')}],['scow',-25320,75950,-62,{}],['monterey',-24950,76110,-62,{}],['monterey',-24925,76098,-62,{c:hex('#5b6f9a')}]]};
for(const k of['RB2','RB5','RB6','RB7'])if(!World.fleets.oakland.keys.includes(k))World.fleets.oakland.keys.push(k);
World.fleets.oakland.lie.push(['starship',-23205,74640,-38,{}],['starship',-23190,74622,-38,{c:hex('#5a4a3a')}],['tug',-21700,73810,-50,{}]);
//PLACES
}
