// South San Francisco's own streetcars in 1923: the South San Francisco Railroad and Power Company, from the tracks of the No. 40 at Leipsic Junction down Grand
// Avenue, over the Southern Pacific and across the marsh to the packing houses at Point San Bruno.
// On record: the route and its year, 1904; the factories and town buildings named here and the years they opened (notes_southcity.md); street plan, shore, freight
// line and the outlines of the factory buildings from the survey of 1915. Guesses: the cars (type, colour, number, times), the look of the factories, who had which building.
'use strict';
{const{LOTS,S0,inP}=World.cab,Y=w=>w.part.key==='Y1',dark=hex('#28343a'),W=hex('#efece2'),brick=hex('#8d4a38'),b2=hex('#7c4335'),pale=hex('#e3dccb'),gy=hex('#b8b3a8'),slate=hex('#545a5c'),iron=hex('#6e7472'),rust=hex('#7d5a46'),wood=hex('#8f7d63');
// ---- the car: a small one of the Santa Cruz kind in dark green
const REC=[[hex('#d09a2c'),hex('#2c4635')],[hex('#6b4a16'),hex('#1d3326')],[hex('#efe0b8'),hex('#d9cfae')]];
class SouthCar extends Birney{
  body(){const g=super.body();for(let i=0;i<g.c.length;i+=4)for(const[a,b]of REC)if(Math.abs(g.c[i]-a[0])<.004&&Math.abs(g.c[i+1]-a[1])<.004&&Math.abs(g.c[i+2]-a[2])<.004){g.c[i]=b[0];g.c[i+1]=b[1];g.c[i+2]=b[2];break}return g}
  letter(m,t,...a){}
  setup(){super.setup();for(const c of this.loco.m.getChildMeshes())if(/UNION/.test(c.material?.name||''))c.dispose()}
  sign(par){for(const e of[-1,1]){const p=BABYLON.MeshBuilder.CreatePlane('txt',{width:1.2,height:.2},this.sc);p.material=this.w.label(e>0?'PACKING HOUSES':'LEIPSIC JUNCT.',1.2,.2,'#16140f','#f2ead2');p.parent=par;p.position.set(0,2.86,e*4.325);p.rotation.y=e>0?Math.PI:0;p.isPickable=false}}}
World.smallCar={ssf:SouthCar};
{const sc=Sprite.car;Sprite.car=function(c){if(window.ride?.line?.id!=='southcity')return sc.call(this,c);const w='#4a5b5c',sway=this.on?Math.sin(this.p*2.6)*.3:0;c.translate(0,sway);c.beginPath();c.moveTo(0,-18);c.lineTo(-13,-25);c.lineWidth=1.3;c.strokeStyle='#f6efdc';c.stroke();
  this.shapes(c,[['#35573f',-16,-14.4,32,10],['#e0d3b2',-15.4,-13.2,30.8,5],['#5a5650',-17.4,-14.4,-13,-17.4,13,-17.4,17.4,-14.4],['#2c3338',-8,-4.8,16,1.8],['#b98a55',16.5,-2.2,4,1.1]]);c.fillStyle=w;for(let i=0;i<5;i++)c.fillRect(-9.6+i*3.9,-12.6,3.1,3.9);c.fillRect(12.6,-12.6,2.8,3.9);c.fillRect(-15.4,-12.6,2.8,3.9);c.fillStyle='#e9b949';c.beginPath();c.arc(16.6,-7.4,1.6,0,7);c.fill();c.translate(0,-sway);for(const x of[-4.6,4.6])this.wheel(c,x,2.7,'#cfd3bd')}}
// ---- the town
CORES.Y1=[['@',-36560,60601,120],['@',-36780,60661,120],['@',-37000,60721,90],['@',-38790,60800,40]];
SITES.Y1S=[['freight','South San Francisco',90,-30,{w:34}]];
SITES.Y1=[['church','@',-37115,60800,{n:1}],['church','@',-36905,60640,{small:1}],['church','@',-37060,60830,{big:1}],['school','@',-37360,60790,{n:'GRAND AVENUE SCHOOL',f:2}],['school','@',-37190,60690,{n:'HIGH SCHOOL',f:2}],
 ['ware','@',-36420,60420,{n:'LUMBER & SUPPLY',w:30}],['stock','@',-33990,60262],['stock','@',-34060,60268],['ranch','@',-38640,61290],['ranch','@',-37990,61500],['ranch','@',-39080,60480]];
const PT=PARTS.find(p=>p.key==='Y1');
PT.grazed=()=>.05;PT.beyond=function(x,z,y,n,w){return y<1.2?[0,0,-1]:n>.8?[1,2,.3]:[0,3,.1]};
const W0=World.prototype,dy=W0.dry;W0.dry=function(x,z){return dy.call(this,x,z)*(Y(this)?.05:1)};
const oc=W0.ocean;W0.ocean=function(){oc.call(this);if(Y(this)&&this.sea){this.sea.unfreezeWorldMatrix();this.sea.position.z=this.Z1/2;this.sea.freezeWorldMatrix()}};
World.fleets.south={keys:['Y1'],way:[['scow',[[-34600,59880],[-33600,59700],[-32200,60600],[-31600,63600]],1.9,.3,{b:2,up:1}],['tug',[[-34700,59930],[-33500,59600],[-31800,61500],[-31500,64500]],3.2,.7,{b:2}],['monterey',[[-33500,60000],[-33200,61200],[-33700,62300]],2.4,.2,{b:2}],['monterey',[[-33000,59400],[-32500,60800],[-32900,62000]],2.6,.6,{b:2,c:hex('#5b6f9a')}],['felucca',[[-33300,59200],[-32600,60000],[-32800,61400]],1.8,.45,{b:2,up:1}],['freighter',[[-30600,56500],[-30300,60000],[-30600,65000]],4,.5,{b:2}]],
 lie:[['scow',-34673,60128,0,{}],['schooner',-34985,60070,90,{}],['scow',-35090,60072,90,{}],['tug',-34880,60072,-90,{}],['monterey',-34262,60118,20,{}],['monterey',-34254,60100,14,{c:hex('#5b6f9a')}],['scow',-34020,60030,90,{}]]};
// Grand Avenue between Spruce Avenue and the railroad: paved from kerb to kerb, a sidewalk and shops on both sides
// San Mateo's Baldwin Avenue and B Street the same, round both tracks: [from, to, middle of the street left of the car's track, half the roadway]
const MAIN=World.mainOf={Y1:[[1900,2790,0,8.2]],R5:[[5070,5215,-1.55,8.6],[5325,5705,-1.55,8.6]],V3:[[300,1125,-1.55,9.4,s=>s<480?.35:s<800?.7:.95],[1640,3275,-1.55,8.4,s=>s>2700?.45:s>2300?.72:.97],[3345,3714,-1.55,7,()=>1]],X1:[[0,2450,-1.55,8.2,s=>s<130?.55:s<1090?.97:s<1290?.6:s<2210?.95:.7],[3570,3784,-1.55,8.2,()=>.9]]},main=w=>MAIN[w.part.key],crossings=(w,A0,A1)=>{const L=w.line,o=[];for(const r of w.townData?.roads||[]){let b=1e9,k=-1;for(const p of r.p)for(let i=A0/5-6|0;i<A1/5+6&&i<L.n;i++){const d=(L.x[i]-p[0])**2+(L.z[i]-p[1])**2;if(d<b){b=d;k=i}}if(b<200)o.push(k*L.st)}return o.sort((a,b)=>a-b).filter((v,i,a)=>!i||v-a[i-1]>14)};
const gd=Town.prototype.grade;Town.prototype.grade=function(){gd.call(this);const w=this.w;if(!main(w))return;const L=w.line;if(Y(w)){const low=new Map();for(let k=0;k<L.n;k++){const st=w.inStreet(k*L.st,20);this.node(L.x[k],L.z[k],8.5,(i,d)=>{const o=low.get(i);if(!o||d<o[0])low.set(i,[d,L.y[k]-(st?.3:.5)])})}for(const[i,[,y]]of low)w.H[i]=Math.min(w.H[i],y)}
  const N=new Map();for(const[a,b,c]of main(w))for(let s=a;s<=b;s+=5){const p=L.off(s,c),y=L.at(s).y;this.node(p[0],p[2],23,(i,d)=>{const o=N.get(i);if(!o||d<o[0])N.set(i,[d,y])})}for(const[i,[d,v]]of N){const y=v-(d<13.4?.24:.02);if(w.H[i]>y&&w.H[i]<y+2)w.H[i]=y;else if(d<20&&w.H[i]<y-.05)w.H[i]=Math.max(w.H[i],y-.35)}};
const cr=W0.coreRows;W0.coreRows=function(){for(const[a,b,c,h,f]of main(this)||[]){const L=this.line,G=crossings(this,a,b),y=Y(this);for(const e of[-1,1])for(let s=a+14;s<b-(y?30:4);s+=8.35){if(G.some(q=>Math.abs(q-s)<13.5)||hash(s|0,e+7)<(y?s<2150?.42:s<2300?.2:.08:f?f(s):.1))continue;const p=L.off(s,c+e*(y?18.9:f?h+11.2:19.3)),t=L.at(s);this.town_.shop(p[0],p[2],Math.atan2(-e*t.tz,e*t.tx))}}return cr.call(this)};
const tk=W0.track;W0.track=function(){tk.call(this);const L=this.line,pave=hex('#8d897f'),kerb=hex('#aaa69c'),walk=hex('#bdb8ab');
  for(const[A0,A1,c,h]of main(this)||[]){const G=crossings(this,A0,A1);for(let a=A0;a<A1;a+=200){const b=Math.min(a+200,A1),p=new Geo(),w=new Geo();sweep(p,L,a,b,5,c?[[c-h,-.1],[-4.9,-.035],[-1.5,-.035],[1.8,-.035],[c+h,-.1]]:[[-h,-.11],[-1.8,-.035],[1.8,-.035],[h,-.11]],pave);for(const e of[-1,1]){let s=a;const run=(u,v)=>{if(v-u<2)return;const P=[[c+e*h,-.3],[c+e*h,.03],[c+e*(h+.25),.035],[c+e*(h+4.1),.07],[c+e*(h+4.2),-.6]];sweep(w,L,u,v,5,e>0?P:P.reverse(),e>0?[kerb,kerb,walk,walk]:[walk,walk,kerb,kerb])};for(const q of G.filter(q=>q>a-8&&q<b+8)){run(s,Math.min(b,Math.max(s,q-6)));s=Math.max(s,q+6)}run(s,b)}
    const ms=[p.mesh('ballast',this.sc,this.stone)];if(w.p.length)ms.push(w.mesh('walk',this.sc,this.solid));ms.forEach(m=>m.receiveShadows=true);this.groups.push({s:(a+b)/2,r:1500,ms})}}};
const l3=W0.landmarks3;W0.landmarks3=function(used,key){if(key||!Y(this))return l3.call(this,used,key);const n0=(this.town_.groupLater||[]).length;this.southCity();const out=l3.call(this,used,key),G=(this.town_.groupLater||[]).slice(n0);if(G.length)this.town_.groups.push(...G.filter(g=>!this.town_.groups.includes(g)));return out};
// a brick or iron building set on its footing: w by d, n floors of h metres, flat roof with a low wall, windows all round
const block=(g,H,w,d,n,h,x,z,c,o={})=>{const lo=Math.max(0,-Math.min(H(x-w/2,z-d/2),H(x+w/2,z-d/2),H(x-w/2,z+d/2),H(x+w/2,z+d/2)))+.4,T=n*h;g.box(w,T+lo,d,x,(T-lo)/2,z,c).box(w+.5,.5,d+.5,x,T+.2,z,o.cap||gy);const P=o.bay||4.6,ww=o.ww||2.3,wh=o.wh||h*.5;
  for(let f=0;f<n;f++){const y=f*h+h*.52;for(const e of[-1,1]){const a=Math.floor((w-2)/P);for(let i=0;i<a;i++)g.box(ww,wh,.16,x+(i-(a-1)/2)*P,y,z+e*(d/2+.05),dark);const b=Math.floor((d-2)/P);for(let i=0;i<b;i++)g.box(.16,wh,ww,x+e*(w/2+.05),y,z+(i-(b-1)/2)*P,dark)}}return T};
// a long iron shed with a raised roof light
const shed=(g,H,w,d,h,x,z,c)=>{const lo=Math.max(0,-Math.min(H(x-w/2,z-d/2),H(x+w/2,z-d/2),H(x-w/2,z+d/2),H(x+w/2,z+d/2)))+.4,p=d*.22;g.box(w,h+lo,d,x,(h-lo)/2,z,c);for(const e of[-1,1]){g.face([[x-w/2-.4,h-.1,z+e*(d/2+.5)],[x+w/2+.4,h-.1,z+e*(d/2+.5)],[x+w/2+.4,h+p,z],[x-w/2-.4,h+p,z]],slate,[0,1,e*.4]);g.face([[x+e*w/2,h-.1,z-d/2],[x+e*w/2,h-.1,z+d/2],[x+e*w/2,h+p,z]],c,[e,0,0]);for(let i=0;i<w/6-1;i++)g.box(3.4,h*.42,.14,x-w/2+6+i*6,h*.52,z+e*(d/2+.04),dark)}
  g.box(w*.86,2.2,d*.24,x,h+p*.95,z,c).box(w*.86+.1,1.1,d*.24+.1,x,h+p*.95+.2,z,dark).box(w*.88,.2,d*.3,x,h+p*.95+1.2,z,slate);for(const e of[-1,1])g.box(.2,h*.75,5,x+e*(w/2+.05),h*.37,z,hex('#3d342c'))};
const stack=(g,H,x,z,h,c=brick)=>g.cyl(1.7,1.05,h+2,x,h/2-1,z,'y',c,14).cyl(1.3,1.3,.7,x,h-.4,z,'y',b2,14);
const at=(x,z,ry)=>(u,v)=>[x+u*Math.cos(ry)+v*Math.sin(ry),z-u*Math.sin(ry)+v*Math.cos(ry)];
Object.assign(W0,{
  // a name painted on a wall: u and v from the middle of the building, v being its front
  wallName(x,z,ry,u,v,y,t,w,h,a=0){const p=at(x,z,ry)(u,v),f=ry+a,d=this.d;this.board(t,w,h,{ry:f,mx:p[0]-d.dx,mz:p[1]-d.dz,nx:Math.sin(f),nz:Math.cos(f)},.1,this.h(x-d.dx,z-d.dz)+y,['#d9cfb4','#2b2a26'])},
  southCity(){
    // the freight yard of the Southern Pacific north of Grand Avenue, ten tracks wide on the survey
    this.onSteam(q=>{if(!q.sites)return;const L=q.L;let k=0,m=1e9;const c=this.ownLine.at(2810);for(let i=0;i<L.n;i++){const e=(L.x[i]-c.x)**2+(L.z[i]-c.z)**2;if(e<m){m=e;k=i}}const up=L.z[Math.min(L.n-1,k+20)]>L.z[k]?1:-1,s=k*L.st;const a=s+up*60,b=s+up*980;this.yardTracks(Math.max(20,Math.min(a,b)),Math.min(L.len-20,Math.max(a,b)),9.2,5,4.6,1,4)});
    // Sign Hill: whitewashed letters some sixty feet high, finished on November 22, 1923
    const on={};for(const k of[0,1,2,3])Object.defineProperty(on,k,{get:()=>SKY.day>=326});
    this.fix(-37478,61700,0,0,0,9000,(g,h)=>{const c=2.7;['SOUTH','SAN FRANCISCO','THE INDUSTRIAL CITY'].forEach((t,r)=>{const w=t.length*6*c;[...t].forEach((ch,i)=>{const F=World.FONT[ch];if(!F)return;for(let b=0;b<25;b++)if(F[b]==='1'){const x=-w/2+(i*6+b%5)*c,z=-r*7.4*c*1.25-(b/5|0)*c*1.25,y=[[0,0],[c,0],[c,-c*1.25],[0,-c*1.25]].map(([u,v])=>[x+u,h(x+u,z+v)+.5,z+v]);g.face(y,W,[0,1,0])}})})},{far:1,on});
    const ga=Math.PI-.265,B={brick:1}; // the way a front looks that stands on the north side of Grand Avenue
    // City Hall of 1920: red brick, white trim and a clock tower after Independence Hall in Philadelphia; the Carnegie library of 1916 behind it
    S0(this,-36975,60735,ga,17,11,(g,H)=>{block(g,H,30,16,2,4.6,0,0,brick,{cap:W,bay:3.6,ww:1.2,wh:2.3});for(const e of[-1,1])g.face([[-15.3,9.5,e*8.4],[15.3,9.5,e*8.4],[13,12.6,0],[-13,12.6,0]],slate,[0,1,e]);g.box(6.4,17,6.4,0,8,-1,brick).box(7,.6,7,0,16.6,-1,W).box(4.8,4.4,4.8,0,19,-1,W);for(const[a,b]of[[0,2.45],[0,-2.45],[2.45,0],[-2.45,0]])g.cyl(1.25,1.25,.12,a,19.2,-1+b,a?'x':'z',hex('#f4f0e2'),20).dial(1.25,a*1.025,19.2,-1+b*1.025,Math.sign(a),Math.sign(b));
      g.cyl(1.9,1.8,3.2,0,22.7,-1,'y',W,8).cyl(2.1,1.2,1.2,0,24.8,-1,'y',W,8).cone(1.1,4.6,0,25.2,-1,slate,slate,8).cyl(.06,.04,3,0,31,-1,'y',W,5);g.box(5,.3,2.4,0,.1,9,gy).box(4.6,.4,2,0,3.9,9,W);for(const x of[-2,2])g.cyl(.22,.2,3.8,x,1.9,9.7,'y',W,10);g.box(1.7,2.7,.15,0,1.5,8.08,hex('#4d3324'))},B);
    S0(this,-37032,60778,ga+Math.PI/2,9,7,(g,H)=>{block(g,H,16,11,1,5,0,0,hex('#cdbf9f'),{cap:hex('#a5553c'),bay:3.2,ww:1.5,wh:2.6});for(const e of[-1,1])g.face([[-8.6,5.1,e*6.1],[8.6,5.1,e*6.1],[6,7.6,0],[-6,7.6,0]],hex('#a5553c'),[0,1,e]);g.box(3.4,4.4,1.6,0,2.1,6,W).box(1.5,2.6,.1,0,1.4,6.85,hex('#4d3324'))});
    // the Western Meat Company at Point San Bruno, 1892 to the 1950s: killing floors, coolers and lard house round a boiler house
    {const x=-34150,z=60098;S0(this,x,z,0,42,40,(g,H)=>{block(g,H,78,34,5,4.2,0,16,brick,{bay:5,ww:1.3,wh:1.7});block(g,H,34,36,4,4.2,-22,-20,b2,{bay:5,ww:1.3,wh:1.7});block(g,H,34,34,3,4.2,20,-20,brick,{bay:4.4,ww:1.3,wh:1.7});g.box(8,5,8,-28,23.6,14,b2).box(9,.4,9,-28,26.2,14,gy);for(const u of[8,20])g.cyl(3,3,4,u,24.6,12,'y',hex('#7a6044'),14).cone(3.3,1.6,u,26.6,12,slate,slate,14);stack(g,H,1,-20,42);stack(g,H,1,-28,34);for(let i=0;i<9;i++)g.box(3,3,.3,-34+i*8.5,1.6,33.2,hex('#4c3a2c'));g.box(78,.9,3,0,.5,34.6,wood)},B);
      this.wallName(x,z,0,0,33.05,18.9,'WESTERN MEAT COMPANY',40,2.6);this.wallName(x,z,0,-5,-1.05,18.9,'WESTERN MEAT COMPANY',30,2,Math.PI)}
    S0(this,-34054,60095,0,33,42,(g,H)=>{block(g,H,60,40,4,4.2,0,20,b2,{bay:5,ww:1.3,wh:1.7});shed(g,H,60,32,8,0,-20,rust);stack(g,H,-26,-2,30)},B);
    S0(this,-33972,60150,0,9,30,(g,H)=>{shed(g,H,15,13,5,0,20,rust);block(g,H,14,18,2,4,0,-14,brick)},B);
    // the works between, unnamed on the survey
    S0(this,-34456,60064,0,36,28,(g,H)=>{block(g,H,68,22,3,4.4,0,14,brick,{bay:4.6});shed(g,H,64,26,7,0,-12,rust);stack(g,H,28,1,30)},B);
    // W. P. Fuller and Company, paint, oil and white lead, 1898: beside its own slip, with rows of tanks
    {const x=-34752,z=60158;S0(this,x,z,0,42,34,(g,H)=>{block(g,H,76,20,4,4.3,0,20,brick,{bay:4.8});shed(g,H,40,26,8,-18,-14,hex('#a89a86'));block(g,H,28,24,2,4.6,20,-14,b2);for(let i=0;i<4;i++)g.cyl(3.4,3.4,8,-30+i*8.4,4,2.6,'y',i%2?iron:hex('#a9aca6'),18).cone(3.5,1,-30+i*8.4,8,2.6,slate,slate,18);stack(g,H,34,4,32)},B);this.wallName(x,z,0,0,30.05,15.3,'W. P. FULLER & CO.  PAINTS  OILS  LEAD',52,2.2);this.wallName(x,z,0,-18,-27.1,6.4,'W. P. FULLER & CO.',22,1.5,Math.PI)}
    S0(this,-35066,60164,0,34,13,(g,H)=>shed(g,H,64,22,7,0,0,rust),{});
    // the steel mills beside the main line: Pacific Coast Steel of 1909 and the pipe works of 1913, whose yard built ships in the war
    const r=.66-Math.PI/2;for(const[x,z,w,d,h,t,k]of[[-35731,61121,112,30,12,'PACIFIC COAST STEEL CO.',5],[-35800,61262,84,24,9,'',2],[-35560,61463,104,34,11,'SHAW-BATCHER PIPE WORKS',1]]){S0(this,x,z,r,w/2+2,d/2+2,(g,H)=>{shed(g,H,w,d,h,0,0,k===1?hex('#8a8d88'):rust);for(let i=0;i<k;i++)stack(g,H,-w/2+14+i*13,d/2+3.4,26+i%2*4,k===5?hex('#5d564f'):brick)},{});if(t)for(const e of[1,-1])this.wallName(x,z,r,8,e*(d/2+.12),h-1.2,t,w*.42,1.9,e>0?0:Math.PI)}
    // the wharf at the point, on piles over the shallows
    for(const[x,z,ry,l,w]of[[-34022,60044,Math.PI/2,56,7],[-34690,60136,0,30,5]])this.fix(x,z,ry,0,0,2600,(g,H)=>{const y=2.3-H(0,0)-this.h(x-this.d.dx,z-this.d.dz)*0,b=this.part.sea-this.h(x-this.d.dx,z-this.d.dz)+2;g.box(w,.35,l,0,b,0,wood);for(let u=-l/2+2;u<l/2;u+=5)for(const e of[-1,1])g.box(.35,6,.35,e*(w/2-.4),b-3,u,hex('#4c4238'))},{far:1})}
});
// tracks beside the cars' own lie open on any slope: the ground is cut wide enough that no corner of the terrain grid stands above them
{const gd=Town.prototype.grade;Town.prototype.grade=function(){gd.call(this);const w=this.w;if(!Y(w)&&!w.part.car40&&!w.part.wideCut||w.part.city)return;const m=new Map();for(const q of w.steam){const L=q.L;for(let k=0;k<L.n;k++)if(!w.part.muni||!w.inT(k*L.st,14))this.node(L.x[k],L.z[k],8.5,(i,d)=>{const o=m.get(i);if(!o||d<o[0])m.set(i,[d,L.y[k]-(q.el?.36:d<4.5?.62:.45)])})}for(const[i,[,y]]of m)w.H[i]=Math.min(w.H[i],y)}}
// no ties of the second track showing through the dirt where both tracks run in a street
}
