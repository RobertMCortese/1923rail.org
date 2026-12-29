// San Francisco's L Taraval car in July 1923: a shuttle of small cars from West Portal by Ulloa Street, Fifteenth Avenue and Taraval Street to 48th Avenue at the ocean.
// On record: the route, its years (to 33rd Avenue in April 1919, to 48th Avenue by January 14, 1923), the small single-truck cars of 1922 and 1923, the places named here
// (notes_taraval.md); streets and houses from the survey of 1915. Guesses: the look of the cars and of the plain buildings, the shape of each dune, two tracks all the way.
'use strict';
{const{S0,inP}=World.cab,Y=w=>w.part.key==='X1',C=-1.55,W0=World.prototype,dark=hex('#28343a'),W=hex('#efece2'),gy=hex('#b8b3a8'),slate=hex('#545a5c'),wood=hex('#8f7d63'),trim=hex('#cfc8b8'),tile=hex('#a5553c');
// ---- the car: a small one on a single truck, in the city's gray
const REC=[[hex('#d09a2c'),hex('#7b8082')],[hex('#6b4a16'),hex('#4a4f52')],[hex('#efe0b8'),hex('#e6e0cf')]];
class LCar extends Birney{
  body(){const g=super.body();for(let i=0;i<g.c.length;i+=4)for(const[a,b]of REC)if(Math.abs(g.c[i]-a[0])<.004&&Math.abs(g.c[i+1]-a[1])<.004&&Math.abs(g.c[i+2]-a[2])<.004){g.c[i]=b[0];g.c[i+1]=b[1];g.c[i+2]=b[2];break}return g}
  letter(m,t,...a){}
  setup(){super.setup();this.w.gripCar=this;for(const c of this.loco.m.getChildMeshes())if(/UNION/.test(c.material?.name||''))c.dispose();this.name(this.loco.m)}
  name(m){Train.prototype.letter.call(this,m,'MUNICIPAL RAILWAY',2.7,.2,1.285,2.83,0,'#5f6568','#e2c06a')}
  sign(par){for(const e of[-1,1]){const p=BABYLON.MeshBuilder.CreatePlane('txt',{width:1.2,height:.2},this.sc);p.material=this.w.label(e>0?'L TARAVAL':'WEST PORTAL',1.2,.2,'#16140f','#f2ead2');p.parent=par;p.position.set(0,2.86,e*4.325);p.rotation.y=e>0?Math.PI:0;p.isPickable=false}}
  // the shuttle's other car, met on the second track, with a few people in it
  others(){const g=this.body(),R=rng(41),cl=['#3a4152','#5b4a3c','#7b2f33','#cfc7b2','#4d5a4a','#2c2c30'].map(hex),sk=hex('#c99a78');for(let i=0;i<7;i++)for(const x of[-.76,.76])if(R()<.45){const z=-2.32+i*.76,c=cl[R()*6|0];g.box(.4,.6,.24,x,1.62,z,c).blob(.115,1.15,x,2.1,z,sk,sk).cyl(.17,.17,.02,x,2.19,z,'y',dark,10)}
    const m=g.mesh('car2',this.sc,this.mat);m.isPickable=false;this.sign(m);this.name(m);return[{m,s:0,w:0}]}}
(World.smallCar??={}).tar=LCar;
const up=Town.prototype.update;Town.prototype.update=function(p){up.call(this,p);const w=this.w;if(Y(w)&&w.gripCar)(w.two??=new World.Oncoming(w)).step(p)};
{const sc=Sprite.car;Sprite.car=function(c){if(window.ride?.line?.id!=='taraval')return sc.call(this,c);const w='#33404f',sway=this.on?Math.sin(this.p*2.6)*.3:0;c.translate(0,sway);c.beginPath();c.moveTo(0,-18);c.lineTo(-13,-25);c.lineWidth=1.3;c.strokeStyle='#f6efdc';c.stroke();
  this.shapes(c,[['#7b8082',-16,-14.4,32,10],['#e0dac8',-15.4,-13.2,30.8,5],['#5a5650',-17.4,-14.4,-13,-17.4,13,-17.4,17.4,-14.4],['#2c3338',-8,-4.8,16,1.8],['#b98a55',16.5,-2.2,4,1.1]]);c.fillStyle=w;for(let i=0;i<5;i++)c.fillRect(-9.6+i*3.9,-12.6,3.1,3.9);c.fillRect(12.6,-12.6,2.8,3.9);c.fillRect(-15.4,-12.6,2.8,3.9);c.fillStyle='#e9b949';c.beginPath();c.arc(16.6,-7.4,1.6,0,7);c.fill();c.translate(0,-sway);for(const x of[-4.6,4.6])this.wheel(c,x,2.7,'#cfd3bd')}}
// ---- the land: a few shops, thin houses, then sand
const TROC=[[-42640,69400],[-42620,69640],[-42250,69640],[-42230,69420]],WOOD=[TROC,[[-41150,70050],[-40480,70120],[-40430,69500],[-40700,69000],[-41050,69000],[-41250,69450]]];
CORES.X1=[];SITES.X1=[];const PT=PARTS.find(p=>p.key==='X1');
PT.grazed=function(x,z){const X=x+this.meta.dx,Z=z+this.meta.dz;return WOOD.some(P=>inP(P,X,Z))?1:X<-44850?0:X<-42700?.05:.13};
// bare sand with patches of lupine and beach grass, more sand toward the ocean
const gr=W0.ground;W0.ground=function(x,z,far){const q=gr.call(this,x,z,far);if(!Y(this))return q;const X=x+this.d.dx,Z=z+this.d.dz;if(X>-42350||WOOD.some(P=>inP(P,X,Z)))return q;const n=noise(X/46+9,Z/46+3)*.6+noise(X/15,Z/15)*.4,west=clamp((-42350-X)/900,0,1),k=clamp((n-.62+.42*west)*4.5,0,1)*.92*west,v=.94+.12*noise(X/7,Z/7);q[0]+=(.86*v-q[0])*k;q[1]+=(.77*v-q[1])*k;q[2]+=(.59*v-q[2])*k;{const b=clamp((-45285-X)/25,0,1)*(z<1e9?1:0);if(b){q[0]+=(1.02*v-q[0])*b;q[1]+=(.94*v-q[1])*b;q[2]+=(.76*v-q[2])*b}}return q};
PT.beyond=function(x,z,y,n){return y<1.2?[0,0,-1]:n>.82?[1,2,.3]:[0,3,.1]};
World.fleets.outside={keys:['X1'],way:[['freighter',[[-48600,64000],[-48100,69500],[-48300,76000]],4,.35,{b:2}],['schooner',[[-49200,75500],[-48500,70500],[-49000,65000]],2.4,.6,{b:2,up:1}],['monterey',[[-46900,71800],[-46650,70100],[-47000,68600]],2.4,.2,{b:2}]],lie:[]};
const dy=W0.dry;W0.dry=function(x,z){return dy.call(this,x,z)*(Y(this)?.05:1)};
const l3=W0.landmarks3;W0.landmarks3=SL.fn(function(used,key){if(key||!Y(this))return l3.call(this,used,key);const n0=(this.town_.groupLater||[]).length;this.parkside();const out=l3.call(this,used,key),G=(this.town_.groupLater||[]).slice(n0);if(G.length)this.town_.groups.push(...G.filter(g=>!this.town_.groups.includes(g)));return out},function*(used,key){if(key||!Y(this))return (yield*SL.f(l3,this,[used,key]));const n0=(this.town_.groupLater||[]).length;if(SL.due())yield;this.parkside();const out=(yield*SL.f(l3,this,[used,key])),G=(this.town_.groupLater||[]).slice(n0);if(G.length)this.town_.groups.push(...G.filter(g=>!this.town_.groups.includes(g)));return out});
const box=(g,h,w,d,H,x,z,c)=>{const y=Math.min(0,h(x-w/2,z-d/2),h(x+w/2,z-d/2),h(x-w/2,z+d/2),h(x+w/2,z+d/2))-.3;g.box(w,H-y,d,x,(H+y)/2,z,c)};
const gable=(g,w,d,y,r,x,z,c,q=.5)=>{for(const s of[-1,1])g.face([[x+s*(w/2+q),y-.15,z-d/2-q],[x+s*(w/2+q),y-.15,z+d/2+q],[x,y+r,z+d/2+q],[x,y+r,z-d/2-q]],c,[s,1.4,0])};
const ends=(g,w,d,y,r,x,z,c)=>{for(const s of[-1,1])g.face([[x-w/2,y-.02,z+s*d/2],[x+w/2,y-.02,z+s*d/2],[x,y+r-.05,z+s*d/2]],c,[0,0,s])};
Object.assign(W0,{
  // a building beside the car line: s metres along, e the side (1 right), back its distance from the middle of the street
  beside(s,e,back,a,b,fn){const L=this.line,p=L.off(s,C+e*back),t=L.at(s),ry=Math.atan2(-e*t.tz,e*t.tx);S0(this,p[0]+this.d.dx,p[2]+this.d.dz,ry,a,b,fn);return{x:p[0],z:p[2],ry,y:this.h(p[0],p[2])}},
  sign1923(q,t,w,h,front,y,u=0,ink=['#f1ead8','#24433c']){this.board(t,w,h,{ry:q.ry,mx:q.x+Math.sin(q.ry)*front+Math.cos(q.ry)*u,mz:q.z+Math.cos(q.ry)*front-Math.sin(q.ry)*u},.05,q.y+y,ink)},
  parkside(){const d=this.d,win=(g,x,y,z,w=1.3,h=1.7)=>g.box(w+.3,h+.3,.1,x,y,z,W).box(w,h,.3,x,y,z,dark);
    // the tunnel's mouth, where people change for the K car and Market Street
    if(this.westPortal){const w=Object.create(this),K={x:-41594,z:70124},j=(this.steam||[]).find(q=>q.L&&!q.second&&Math.hypot(q.L.x[0]+d.dx-K.x,q.L.z[0]+d.dz-K.z)<60);if(j){const P=j.L,a=P.at(6),b={x:a.x-a.tx*8.5,z:a.z-a.tz*8.5,y:P.at(0).y,tx:a.tx,tz:a.tz};
      w.line={len:1e4,at:()=>b,off:(s,l)=>[b.x+b.tz*l,b.y,b.z-b.tx*l]};w.earthAt=()=>hex('#6d6a43');w.westPortal(500);const f=new Geo(),q=o=>[b.x+b.tz*o[0]+b.tx*-1.4,b.y+o[1],b.z-b.tx*o[0]-b.tz*1.4];f.face([q([C-4.3,-.4]),q([C+4.3,-.4]),q([C+4.3,7.3]),q([C-4.3,7.3])],[.03,.03,.03],[b.tx,0,b.tz]);const m=f.mesh('portals',this.sc,this.solid);m.freezeWorldMatrix()}}
    // the sales office of the Parkside Realty Company at 33rd Avenue, as in a photograph of 1923
    {const q=this.beside(2416,1,19,6,5,(g,h)=>{const c=hex('#d9cfae');box(g,h,9,7,3.5,0,0,c);g.box(9.6,.3,7.8,0,3.6,0,trim).box(9,1.5,.3,0,4.4,3.4,c).box(9.3,.18,.5,0,5.2,3.4,trim);g.box(1.2,2.4,.14,0,1.2,3.52,hex('#4c3a2c'));for(const x of[-2.7,2.7])win(g,x,1.8,3.52,2.2,1.7);g.box(3,.16,1.6,0,.02,4.3,wood)});this.sign1923(q,'PARKSIDE SALES OFFICE',7.6,.8,3.56,4.4)}
    // Eugene Williams' store at 32nd Avenue, with his rooms above
    {const q=this.beside(2318,-1,20.5,6.5,8,(g,h)=>{const c=hex('#cbbf9d');box(g,h,11,14,7,0,0,c);g.box(11.7,.4,14.8,0,7.1,0,trim).box(11,1.2,.4,0,7.7,6.8,c).box(11.5,.25,.8,0,8.4,6.8,trim);g.box(9.6,2.5,.12,0,1.7,7.04,dark).box(1.3,2.7,.16,0,1.35,7.06,hex('#5a3a28'));for(const x of[-3.6,-1.2,1.2,3.6])win(g,x,5.3,7.04,1.1,1.7);g.face([[-5.2,3.35,7],[5.2,3.35,7],[5.2,2.75,8.9],[-5.2,2.75,8.9]],hex('#8a2f26'),[0,1,.4]);for(const x of[-3.7,3.7])g.box(2.6,.7,.8,x,.4,7.7,wood);for(let i=0;i<10;i++)g.blob(.17,.8,(i<5?-4.7:2.7)+(i%5)*.5,.85,7.7,[hex('#c8622c'),hex('#d9a93a'),hex('#6d8a3a')][i%3],hex('#8a5a2a'))});this.sign1923(q,'E. WILLIAMS  GROCERIES',8.4,.75,7.08,3.9)}
    // the first Parkside School of 1909, one plain wooden room on Taraval Street near 31st Avenue
    {const q=this.beside(2150,1,24,6.5,9,(g,h)=>{const c=hex('#e4dcc4');box(g,h,9.6,14,4.4,0,0,c);gable(g,9.6,14,4.4,3,0,0,slate);ends(g,9.6,14,4.4,3,0,0,c);g.box(1.5,2.5,.14,0,1.25,7.04,hex('#4c3a2c')).box(3.2,.2,2,0,.0,8,wood);for(const x of[-3,3])win(g,x,2.2,7.04);for(const s of[-1,1])for(const z of[-4.6,-1.6,1.4,4.4])g.box(.14,1.9,1.3,s*4.84,2.3,z,dark);g.box(1.7,2,1.7,0,8,4.6,c).cone(1.5,1.7,0,9,4.6,slate,slate,4,.785).cyl(.05,.04,9,5.6,4.4,8,'y',W,6)});this.sign1923(q,'PARKSIDE SCHOOL',4,.45,7.1,3.3)}
    // the volunteer firehouse on 28th Avenue near Ulloa Street
    {const x=-43466,z=70106;if(this.inside([x,z],40)){const ry=this.toStreet?.(x,z,1)??0,p=this.spot?this.kinSpot(x,z,ry,5,6):[x,z];S0(this,p[0],p[1],ry,5,6,(g,h)=>{const c=hex('#9c4a38');box(g,h,7,10,4.2,0,0,c);gable(g,7,10,4.2,2.2,0,0,slate);ends(g,7,10,4.2,2.2,0,0,c);g.box(3.2,3,.14,0,1.5,5.04,W).box(2.9,2.8,.18,0,1.45,5.05,hex('#6d2f24')).box(1.5,3,1.5,0,7,3,W).cone(1.4,1.4,0,8.5,3,slate,slate,4,.785)});this.board('PARKSIDE VOLUNTEERS',3.3,.36,{ry,mx:p[0]-d.dx+Math.sin(ry)*5.1,mz:p[1]-d.dz+Math.cos(ry)*5.1},.04,this.h(p[0]-d.dx,p[1]-d.dz)+3.5)}}
    // the Trocadero, a roadhouse of 1892 among George Greene's eucalyptus trees, white with a turret and a deep porch
    S0(this,-42461,69512,.3,15,12,(g,h)=>{const c=W,r=hex('#6f7a6a');box(g,h,22,14,6.6,0,0,c);for(const s of[-1,1])g.face([[-11.8,6.4,s*7.8],[11.8,6.4,s*7.8],[7,10.6,0],[-7,10.6,0]],r,[0,1.3,s]);for(const s of[-1,1])g.face([[s*11.8,6.4,-7.8],[s*11.8,6.4,7.8],[s*7,10.6,0]],r,[s,1.2,0]);g.box(26,.3,4,0,3.4,8.9,r).box(26,.3,4,0,.2,8.9,wood);for(let i=0;i<8;i++)g.box(.22,3.2,.22,-12.6+i*3.6,1.8,10.7,c);g.cyl(2.5,2.5,10,10.5,4.4,6.6,'y',c,14).cone(3,4.2,10.5,9.4,6.6,r,r,14);for(const x of[-8.4,-5,-1.6,1.8,5.2])for(const y of[1.9,5])win(g,x,y,7.04,1.1,1.7);for(const a of[0,.9,1.8])g.box(.9,1.5,.14,10.5+Math.sin(a)*2.5,6.8,6.6+Math.cos(a)*2.5,dark)});
    // Tait's at the Beach, the big roadhouse at the foot of Sloat Boulevard, facing the ocean
    {const ry=-Math.PI/2+.06,[x,z]=this.kinSpot(-45110,69500,ry,21,14);S0(this,x,z,ry,22,13,(g,h)=>{const c=hex('#e2d7ba');box(g,h,36,18,7.4,0,0,c);for(const s of[-1,1])g.face([[-19,7.2,s*10],[19,7.2,s*10],[14,10.4,0],[-14,10.4,0]],tile,[0,1.3,s]);for(const s of[-1,1])g.face([[s*19,7.2,-10],[s*19,7.2,10],[s*14,10.4,0]],tile,[s,1.2,0]);g.box(30,3.9,4,0,1.9,10.6,c).box(31,.4,4.8,0,4,10.6,trim);for(let i=0;i<9;i++)g.box(2.5,2.5,.14,-12.8+i*3.2,2,12.66,dark);for(let i=0;i<9;i++)win(g,-12.8+i*3.2,5.8,9.05,1.5,1.7);g.box(3,3.4,.3,0,1.6,12.8,hex('#5a3a28'))});this.board("TAIT'S AT THE BEACH",15,1.1,{ry,mx:x-d.dx+Math.sin(ry)*12.9,mz:z-d.dz+Math.cos(ry)*12.9},.1,this.h(x-d.dx,z-d.dz)+4.9,['#5a2420','#f1ead8'])}}
});
}

// The dunes' own birds: white-crowned sparrows sing from the scrub all the way in from the beach, and the sand has few of the hay field's larks.
// California quail and wrentits lived here too, but no free recording of them has been found.
{const h0=Sound.prototype.habitat;Sound.prototype.habitat=function(x,z){const H=h0.call(this,x,z),w=this.w0;if(w?.part.key!=='X1')return H;const k=clamp((w.line.near?w.line.near(x,z):w.life.folk.near(x,z)[0])/1600-.5,0,1);H.shore=Math.max(H.shore,.45*k*H.open);H.open*=1-.45*k;return H}}
