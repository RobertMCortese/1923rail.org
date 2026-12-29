// The Market Street Railway's other cable cars in San Francisco in 1923, and the small electric cars that a counterweight helped over the Fillmore Street hill.
// On record (notes_msr.md): the routes; Washington and Jackson with the single-ended cars of Powell Street; Sacramento and Clay and Castro Street with double-ended ones; Pacific Avenue
// with the last grip cars and trailers, changed round at each end; on Fillmore Street, from Broadway to Green, a cable under the street that tied a car going down to one going up.
// Guesses: colours, how often they ran, the exact shape of the grip car, its trailer and the hill car.
'use strict';
{const co='MARKET STREET RAILWAY COMPANY',grn=hex('#2f5440'),dk=hex('#1d382a'),cr=hex('#e0d3b2'),rf=hex('#55504a'),wd=hex('#9a6638'),lw=hex('#b98852'),ir=hex('#26282a'),br=hex('#c79a45'),fl=hex('#6d543a'),sk=hex('#c99a78');
Object.assign(CABS,{wj:{co,dest:'WASHINGTON & JACKSON STS.',single:1,green:1},clay:{co,dest:'SACRAMENTO & CLAY STS.',green:1},castro:{co,dest:'CASTRO STREET',green:1},pacific:{co,dest:'PACIFIC AVENUE',green:1},jones:{co:'CALIFORNIA ST. CABLE R.R. CO.',dest:'JONES STREET'}});
// ---- Pacific Avenue: a small open grip car that pulls a closed trailer
CARS.trail={n:4,z0:-1.95,dz:1.3,x:[.62,.62],Z:[-1.95,-.65,.65,1.95],y:1.12,floor:.72,door:3.05,out:1.35,inn:2.9};
const GAP=.55,DL=5.2,TL=7.3;
const under=(g,z,e=.6)=>{for(const u of[-e,e])for(const x of[-.533,.533])g.cyl(.29,.29,.07,x,.29,z+u,'x',ir,16);g.box(.9,.12,2*e+.3,0,.42,z,ir);for(const x of[-.66,.66])g.box(.08,.16,2*e+.5,x,.36,z,ir)};
class GripTrain extends CableCar{
  constructor(w){super(w);const old=this.loco.m;for(const c of old.getChildMeshes(true))if(c.name==='txt')c.dispose();
    const mk=g=>{const m=g.mesh('car',this.sc,this.mat);m.alwaysSelectAsActiveMesh=true;return m},a=mk(this.dummy()),b=mk(this.trailer());for(const c of old.getChildren())c.parent=a;old.dispose();
    this.grip.position.z=.1;this.tb.position.z=.17;this.wb.position.z=.17;for(const m of a.getChildMeshes(true))if(m.name==='gear'&&![this.grip,this.tb,this.wb].includes(m))m.dispose();
    this.loco={m:a,len:DL,d:1.1};this.tail={m:b,len:TL,d:1.75};this.cars=[this.loco,this.tail];this.coaches=[this.tail];this.kind=CARS.trail;
    const L=(m,t,W,h,x,y,z)=>Train.prototype.letter.call(this,m,t,W,h,x,y,z,'#24402f','#e2c06a');L(b,co,2.9,.17,1.232,.98,0);for(const e of[-1,1]){const p=BABYLON.MeshBuilder.CreatePlane('txt',{width:1.7,height:.24},this.sc);p.material=this.w.label('PACIFIC AVENUE',1.7,.24,'#efe6cf','#24402f');p.parent=a;p.position.set(0,2.72,e*2.44);p.rotation.y=e>0?Math.PI:0;p.isPickable=false}
    this.cab={x:0,y:2.42,z:-.35,lamp:[2.6,2.6]};this.perch={x:.3,z:-.55};this.nose=[2.3,2.95];this.car={x:.62,z0:-1.95,dz:1.3,rows:4,sit:1.94,up:2.42};this.beam=[0,1.5,2.5];this.bulbs=[-2,-.6,.6,2].map(z=>[0,2.78,z]);
    this.room={driver:(x,z)=>Math.abs(x)<.28&&Math.abs(z)<.95||Math.abs(x)<.95&&Math.abs(Math.abs(z)-1.02)<.16,seat:(x,z)=>{const p=Math.abs(x),q=Math.abs(z);return q<3.5&&(p<.28||p<.85&&q>2.75)}};this.place()}
  get length(){return this.tail?DL+GAP+TL:DL}
  place(){if(!this.tail)return super.place();const L=this.w.line,D=this.dir??=1;let o=0;for(const c of this.cars){const m=this.s-D*(o+c.len/2),a=this.w.rail(m+D*c.d,D),b=this.w.rail(m-D*c.d,D),dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z;c.s=m;c.m.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);c.m.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0);o+=c.len+GAP}}
  crew(D,W,t,v,k){super.crew(D,W,t,v,k);D.lz=-.5;const f=(m,r)=>W(m.position.x,.72+Math.cos(m.rotation.x)*r,m.position.z+Math.sin(m.rotation.x)*r);D.grip={1:f(this.grip,1.17),'-1':f(this.wb,1.05)}}
  // the grip car: seats round the gripman, facing the street, under a plain roof
  dummy(g=new Geo(),z0=0){const F=.72,E=2.4,B=(a,b,c,x,y,z,k)=>g.box(a,b,c,x,y,z+z0,k);under(g,z0,.7);B(2.1,.14,2*E+.1,0,F-.09,0,ir);B(2.2,.05,2*E,0,F-.025,0,fl);
    for(const x of[-1,1]){B(.3,.05,2*E-.4,x*1.24,.38,0,fl);B(.04,.3,2*E-.4,x*1.08,.52,0,dk);for(const e of[-1,1]){B(.42,.07,1.2,x*.66,F+.42,e*1.72,lw);B(.05,.42,1.2,x*.42,F+.7,e*1.72,lw);B(.36,.38,.05,x*.66,F+.2,e*1.72,wd);for(const z of[.95,E-.06])g.cyl(.028,.028,2.0,x*1.08,F+1,z0+e*z,'y',br,8)}B(.05,.16,2*E,x*1.12,2.7,0,grn)}
    for(const e of[-1,1]){B(1.9,.82,.06,0,F+.4,e*E,grn);B(1.96,.05,.1,0,F+.83,e*E,br);B(1.5,.46,.02,0,F+.42,e*(E+.035),dk);B(2.2,.2,.06,0,2.7,e*E,grn);B(1.7,.16,.12,0,F-.1,e*(E+.08),ir);g.cyl(.17,.17,.16,0,F+.62,z0+e*(E+.13),'z',br,16).cyl(.14,.14,.02,0,F+.62,z0+e*(E+.22),'z',hex('#fff3c4'),16)}
    B(.22,.06,1,0,F+.03,.1,ir);this.roof(g,E+.2,z0);return g}
  roof(g,R,z0,H=2.82){const y=q=>H+.24*Math.sqrt(Math.max(0,1-q*q)),n=8;for(let i=0;i<n;i++){const a=-1+2*i/n,b=a+2/n;g.face([[a*1.26,y(a),z0+R],[b*1.26,y(b),z0+R],[b*1.26,y(b),z0-R],[a*1.26,y(a),z0-R]],rf,[(a+b)*.7,2,0]);g.face([[a*1.2,y(a)-.05,z0+R-.05],[b*1.2,y(b)-.05,z0+R-.05],[b*1.2,y(b)-.05,z0-R+.05],[a*1.2,y(a)-.05,z0-R+.05]],cr,[0,-1,0])}
    for(const e of[-1,1])for(let i=0;i<n;i++){const a=-1+2*i/n,b=a+2/n;g.face([[a*1.26,y(a),z0+e*R],[b*1.26,y(b),z0+e*R],[b*1.26,H-.08,z0+e*R],[a*1.26,H-.08,z0+e*R]],grn,[0,0,e])}}
  // the trailer: closed, benches along both walls, an open platform at each end
  trailer(g=new Geo(),z0=0){const F=.72,S=2.7,E=3.55,H=1.2,B=(a,b,c,x,y,z,k)=>g.box(a,b,c,x,y,z+z0,k);for(const z of[-1.75,1.75])under(g,z0+z,.45);B(2.2,.14,2*E+.1,0,F-.09,0,ir);B(2.3,.05,2*E,0,F-.025,0,fl);
    for(const x of[-1,1]){B(.06,.78,2*S,x*H,F+.39,0,grn);B(.03,.74,2*S-.06,x*(H-.05),F+.39,0,wd);B(.09,.06,2*S,x*H,F+.8,0,dk);B(.07,.2,2*S,x*H,2.68,0,grn);for(let i=0;i<=6;i++)B(.07,1.1,i%6?.08:.14,x*H,F+1.35,-S+i*S/3,grn);B(.42,.08,2*S-.2,x*.94,F+.4,0,lw);B(.06,.42,2*S-.2,x*1.12,F+.66,0,lw);B(.38,.34,2*S-.25,x*.96,F+.18,0,wd)}
    for(const e of[-1,1]){for(const x of[-1,1]){B(.82,.8,.05,x*.8,F+.4,e*S,grn);B(.82,.2,.05,x*.8,2.68,e*S,grn);for(const u of[.4,1.18])B(.08,1.1,.05,x*u,F+1.35,e*S,grn);g.cyl(.026,.026,2,x*1.1,F+1,z0+e*(E-.05),'y',br,8);B(.3,.04,.6,x*1.16,.42,e*3.1,fl)}B(1.6,.9,.05,0,F+.45,e*E,grn);B(1.66,.05,.08,0,F+.91,e*E,br);B(2.3,.18,.05,0,2.7,e*E,grn);B(1.6,.14,.12,0,F-.1,e*(E+.06),ir)}
    B(.1,.08,GAP+.3,0,F-.12,E+.25,ir);this.roof(g,E+.15,z0);return g}
  // the train met on the other track is one piece, with a few people in it; its middle is the middle of the grip car
  shell(){if(!this.tail)return super.shell();const g=this.dummy();this.trailer(g,-(DL/2+GAP+TL/2));return g}
  set grip(v){this._g=v}get grip(){return this._g}
}
World.cableCars={...World.cableCars,pacific:GripTrain};
// ---- the Fillmore Street hill: a small single-truck car, green, on a grade of up to 25 per cent
const REC=[[hex('#d09a2c'),hex('#2c4635')],[hex('#6b4a16'),hex('#1d3326')],[hex('#efe0b8'),hex('#e0d6bb')]];
class HillCar extends Birney{
  body(){const g=super.body();for(let i=0;i<g.c.length;i+=4)for(const[a,b]of REC)if(Math.abs(g.c[i]-a[0])<.004&&Math.abs(g.c[i+1]-a[1])<.004&&Math.abs(g.c[i+2]-a[2])<.004){g.c[i]=b[0];g.c[i+1]=b[1];g.c[i+2]=b[2];break}return g}
  letter(){}
  setup(){super.setup();this.w.gripCar=this;for(const c of this.loco.m.getChildMeshes())if(/UNION/.test(c.material?.name||''))c.dispose();this.name(this.loco.m)}
  name(m){Train.prototype.letter.call(this,m,co,3.1,.17,1.285,2.83,0,'#2c4635','#e2c06a')}
  sign(par){for(const e of[-1,1]){const p=BABYLON.MeshBuilder.CreatePlane('txt',{width:1.2,height:.2},this.sc);p.material=this.w.label('FILLMORE HILL',1.2,.2,'#16140f','#f2ead2');p.parent=par;p.position.set(0,2.86,e*4.325);p.rotation.y=e>0?Math.PI:0;p.isPickable=false}}
  // from Broadway to Green Street the car on the other track holds the balance, so the hill hardly counts
  step(dt,max){const L=this.w.line,g=L.at(this.s-this.dir*4).g*this.dir;if(this.v>.02||this.throttle>.05)this.v=Math.max(0,this.v+g*9.81*.96*dt*(this.s<300||g>0?1:.75));super.step(dt,max)}
  others(){const g=this.body(),R=rng(43),cl=['#3a4152','#5b4a3c','#7b2f33','#cfc7b2','#4d5a4a','#2c2c30'].map(hex);for(let i=0;i<7;i++)for(const x of[-.76,.76])if(R()<.45){const z=-2.32+i*.76,c=cl[R()*6|0];g.box(.4,.6,.24,x,1.62,z,c).blob(.115,1.15,x,2.1,z,sk,sk).cyl(.17,.17,.02,x,2.19,z,'y',ir,10)}
    const m=g.mesh('car2',this.sc,this.mat);m.isPickable=false;this.sign(m);this.name(m);return[{m,s:0,w:0}]}}
(World.smallCar??={}).hill=HillCar;
{const sc=Sprite.car;Sprite.car=function(c){const id=window.ride?.line?.id;if(id==='m54'){const w='#33404f';this.shapes(c,[['#2f5440',5,-5.6,16,2],['#e6dcc2',3.6,-16.8,18.8,2],['#2f5440',5,-9.4,1.6,4.2],['#2f5440',19.4,-9.4,1.6,4.2],['#2f5440',-22,-14.4,23,9.6],['#e6dcc2',-24,-16.8,27,2]]);c.fillStyle='#c79a45';for(const x of[5.6,12.6,20])c.fillRect(x,-15,1,9.6);c.fillStyle=w;for(let i=0;i<5;i++)c.fillRect(-20.6+i*4.3,-13,3.3,4);for(const x of[-18,-3,9,17])this.wheel(c,x,2,'#cfd3bd');return}
  if(id!=='m55')return sc.call(this,c);const o=window.ride.line.id;window.ride.line.id='southcity';try{sc.call(this,c)}finally{window.ride.line.id=o}}}
}
