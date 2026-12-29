// What the land and the streets beside the Market Street Railway's other lines looked like in 1923, one set of rules for the whole city (landscapes N01 and on).
// Where houses stood follows the survey of 1915 (window.MSRGRID); what kind of building stood on which lot is a guess, by district.
'use strict';
{const{PARKS,LAWNS,LOTS,inP}=World.cab,W0=World.prototype,GR=window.MSRGRID,NET=PARTS.filter(p=>/^N\d\d$/.test(p.key)),Y=w=>/^N\d\d$/.test(w.part.key);
PARKS.push(...window.MSRPARKS);
const F=[-35398,76086],cell=(i,j)=>i<0||j<0||i>=GR.nx||j>=GR.nx?0:+GR.g[j*GR.nx+i]||0;
// 0 open country, 1 built up; smoothed a little, because a block is about one square of the grid
const built=(X,Z)=>{if(Z>73850)return X<-43300?clamp((X+45300)/2600,.12,.8):1;if(X>-38850&&Z<67000&&(Z<66480||X<-36950))return X>-37050?.2:.06; // fields between the Crocker tract and the bay shore
  const u=(X-GR.x)/GR.c-.5,v=(Z-GR.z)/GR.c-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
  if(X>-36850){ // the survey stops here; Potrero Hill, the works by the bay and Bayview by the city's own description of these districts
    if(Z>72400)return 1;if(Z>71300)return X<-35300?.85:.55;return Z>70300?.45:.4}
  const s=cell(i,j)*(1-a)*(1-b)+cell(i+1,j)*a*(1-b)+cell(i,j+1)*(1-a)*b+cell(i+1,j+1)*a*b;return clamp(s/9*1.75,0,1)};
World.sfBuilt=built;
const sunset=(X,Z)=>X<-42150&&Z<72960&&Z>68600;
const sand=(X,Z)=>sunset(X,Z)?clamp((-42150-X)/700,.25,1)*clamp((.75-built(X,Z))*2.2,0,1):0;
// woods that stood in 1923: Sutro Forest, Stern Grove, the Presidio
const WOOD=[[[-41250,72500],[-40300,72600],[-40150,71900],[-40500,71300],[-41100,71350],[-41500,71900]],[[-41150,70050],[-40480,70120],[-40430,69500],[-40700,69000],[-41050,69000],[-41250,69450]],[[-42640,69400],[-42620,69640],[-42250,69640],[-42230,69420]]];
const wood=(X,Z)=>WOOD.some(P=>inP(P,X,Z));
const pick=(X,Z,u,own)=>{const d=Math.hypot(X-F[0],Z-F[1]),south=Z<75980+(X+35521)*1.02-30;
  // the works and warehouses by the bay: Third Street, the lower Mission Creek, the north shore
  if(X>-36100&&Z<74500&&Z>71800)return own?(u<.4?6:u<.62?5:u<.8?3:7):X>-35500||Z>73300?(u<.6?6:u<.85?7:5):u<.4?0:u<.75?1:3;
  if(south){if(X>-37500&&Z>73900)return own?(u<.36?6:u<.58?7:u<.76?13:u<.9?5:3):u<.42?6:u<.62?7:u<.78?5:u<.9?0:3;
    if(Z>72700&&X>-37600)return own?(u<.4?6:u<.6?5:u<.85?3:13):u<.5?6:u<.65?5:u<.85?0:3;
    const b=built(X,Z);if(b<.25)return u<.7?0:1;if(own)return b>.85?(u<.34?3:u<.5?13:u<.72?2:u<.86?1:u<.96?0:5):u<.42?0:u<.8?1:u<.92?2:3;return u<.4?0:u<.78?1:u<.88?2:u<.96?3:13}
  if(Z>77290&&X<-36300)return u<.45?6:u<.7?7:u<.9?4:5;if(Z>76330&&X>-37260&&X<-36260)return u<.3?0:u<.52?1:u<.72?2:u<.86?3:u<.94?13:5;if(X>-36260&&Z<76250)return u<.32?10:u<.66?11:u<.86?12:7;if(X>-36260)return u<.5?6:u<.7?5:u<.85?13:4;
  if(X>-36640)return Z<75650?(u<.4?10:u<.6?11:u<.8?14:7):u<.6?6:u<.75?4:u<.88?13:5;if(X>-37450)return Z<75640?(u<.22?9:u<.42?8:u<.72?14:u<.9?13:3):u<.16?8:u<.24?9:u<.4?13:u<.48?14:u<.76?2:3;if(X>-37950)return u<.15?6:u<.3?8:u<.45?13:u<.75?2:3;
  // the Western Addition: flats over shops on the car streets, Victorian houses and flats behind; then the Richmond's rows of new houses
  if(own)return X>-40600?(u<.4?3:u<.52?13:u<.74?2:u<.9?1:u<.96?0:5):u<.3?3:u<.36?13:u<.6?2:u<.82?1:0;return u<.35?0:u<.7?1:u<.86?2:u<.97?3:13};
for(const P of NET){const k=P.key;CORES[k]=[];SITES[k]=[];P.pick=pick;P.low=60000;P.tight=(X,Z)=>X>-37900&&Z>73900;P.open=(X,Z)=>built(X,Z)<.3||wood(X,Z);
  P.thin=(X,Z,own)=>{const b=built(X,Z);return wood(X,Z)?1:own?clamp(.96-b*1.5,.03,1):1-b};
  const og=P.grazed;P.grazed=function(x,z){const X=x+this.meta.dx,Z=z+this.meta.dz;if(wood(X,Z))return 1.2;if(PARKS.some(P=>inP(P,X,Z)))return og.call(this,x,z);return sunset(X,Z)?.03:P.open(X,Z)?.1:og.call(this,x,z)};
  P.beyond=function(x,z,y,n){return y<1.2?[0,0,-1]:n>.82?[1,2,.3]:[0,3,.1]}}
// the dunes of the Sunset, where no one had built yet
const gr=W0.ground;W0.ground=function(x,z,far){const q=gr.call(this,x,z,far);if(!Y(this))return q;const X=x+this.d.dx,Z=z+this.d.dz,s=sand(X,Z);if(!s||wood(X,Z)||this.s2(this.rd,x,z)<9||this.s2(this.td,x,z)<13)return q;const n=noise(X/46+9,Z/46+3)*.6+noise(X/15,Z/15)*.4,k=clamp((n-.55+.42*s)*4.5,0,1)*.92*s,v=.94+.12*noise(X/7,Z/7);q[0]+=(.86*v-q[0])*k;q[1]+=(.77*v-q[1])*k;q[2]+=(.59*v-q[2])*k;return q};
const dy=W0.dry;W0.dry=function(x,z){return dy.call(this,x,z)*(Y(this)?.05:1)};
// between Third Street and the bay, from Islais Creek to the ship channel: works, foundries and sheds. How they stood is a guess, apart from those named in msrmarks.js
const works=w=>{const d=w.d,g=new Geo(),R=rng(1885),cs=['#8a4c39','#9a6a50','#7b7a74','#a59c8c','#6f6a62','#8f4a3a'].map(hex);let n=0;for(let X=-34775;X<-34150;X+=62)for(let Z=70900;Z<73900;Z+=46){const p=[X+R()*8,Z+R()*6],r=R(),r2=R();if(r<.24||!w.inside(p,60)||LOTS.some(P=>inP(P,...p)||inP(P,p[0]+24,p[1])||inP(P,p[0]-24,p[1])))continue;const x=p[0]-d.dx,z=p[1]-d.dz,a=20+r*9,b=13+r2*6;if([[0,0],[-a,-b],[a,-b],[a,b],[-a,b]].some(([u,v])=>w.h(x+u,z+v)<1.4||w.s2(w.td,x+u,z+v)<27||w.s2(w.rd,x+u,z+v)<9))continue;const c=cs[r2*6|0],H=5+r*7,y=w.h(x,z);n++;g.at(x,y,z,0,-.082,0).box(a*2,H+3,b*2,0,H/2-1.5,0,c);const m=Math.max(1,Math.round(b/7));for(let i=0;i<m;i++){const z0=-b+2*b*i/m,z1=z0+2*b/m,zm=(z0+z1)/2;g.face([[-a-.4,H,z0],[a+.4,H,z0],[a+.4,H+2.6,zm],[-a-.4,H+2.6,zm]],hex('#5e5a55'),[0,1,-.7]);g.face([[-a-.4,H,z1],[a+.4,H,z1],[a+.4,H+2.6,zm],[-a-.4,H+2.6,zm]],hex('#6b665f'),[0,1,.7]);for(const e of[-1,1])g.face([[e*a,H,z0],[e*a,H,z1],[e*a,H+2.6,zm]],c,[e,0,0])}
    for(let i=0;i<Math.round(a/3);i++){const u=-a+3+i*6;for(const e of[-1,1])g.box(2.6,H*.45,.16,u,H*.52,e*(b+.02),hex('#39434a'))}if(r2>.72)g.cyl(1.3,.9,H+15,a-4,(H+15)/2,b+3,'y',hex('#8a4c39'),12)}
  g.home();if(!n)return;const m=g.mesh('landmark',w.sc,w.solid);m.isPickable=false;m.freezeWorldMatrix();(w.town_.groupLater??=[]).push({m,x:-34600-d.dx,z:72300-d.dz,r:3600})};
// Market Street's outer pair of tracks, the city's own, beside the company's inner pair
const cm=W0.cityMarks;W0.cityMarks=SL.fn(function(){cm.call(this);if(Y(this))works(this);if(this.part.key!=='N14')return;const L=this.line,g=new Geo(),tp=hex('#9a9c9e');for(let u=8;u<Math.min(4650,L.len-12);u+=10)for(const o of[3.1,-6.2])for(const k of[-.7175,.7175]){const q=(s,w)=>{const p=L.off(s,o+k+w);return[p[0],Math.max(p[1]-.005,this.h(p[0],p[2])+.03),p[2]]};g.face([q(u,-.05),q(u+10,-.05),q(u+10,.05),q(u,.05)],tp,[0,1,0])}const m=g.mesh('landmark',this.sc,this.solid);m.isPickable=false;m.freezeWorldMatrix();this.groups.push({s:L.len/2,r:4000,ms:[m]})},function*(){(yield*SL.f(cm,this,[]));if(Y(this))works(this);if(this.part.key!=='N14')return;const L=this.line,g=new Geo(),tp=hex('#9a9c9e');for(let u=8;u<Math.min(4650,L.len-12);u+=10){if(SL.due())yield;for(const o of[3.1,-6.2]){if(SL.due())yield;for(const k of[-.7175,.7175]){if(SL.due())yield;{const q=(s,w)=>{const p=L.off(s,o+k+w);return[p[0],Math.max(p[1]-.005,this.h(p[0],p[2])+.03),p[2]]};g.face([q(u,-.05),q(u+10,-.05),q(u+10,.05),q(u,.05)],tp,[0,1,0])}}}}const m=g.mesh('landmark',this.sc,this.solid);m.isPickable=false;m.freezeWorldMatrix();this.groups.push({s:L.len/2,r:4000,ms:[m]})});
}
