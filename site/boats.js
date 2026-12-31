// Boats and ships of 1923 at the ports the ride passes. Places are in the ride's own grid (metres east, north).
// On record: the Municipal Wharf at Santa Cruz opened December 5, 1914; the old Railroad Wharf was taken down in 1922 and its Italian fishermen moved over
// (santacruztrains.com 2020/08); lumber steamers such as the William H. Murphy tied up there about 1916 (santacruztrains.com 2025/01).
// Guesses: how many boats lay there on a given day, their colours, and the hours they went out. Feluccas with a slanting lateen sail were giving way to motor boats.
'use strict';
const PORTS=[
 {n:'Santa Cruz',at:[-1240,-16460],muni:1,moor:[[-1130,-16400],[-1090,-16440],[-1120,-16480],[-1060,-16390],[-1165,-16350],[-1310,-16530],[-1350,-16490],[-1290,-16570],[-1390,-16455]],
  ship:[-1187,-16492],round:[[-900,-16500,260,150],[-960,-16790,300,130],[-600,-16250,200,110],[-1330,-16860,190,90]],liner:-20500},
 {n:'Capitola',pier:1}];
// a planked hull: L long, B wide, F freeboard; sharp at both ends (w 1) or square at the stern
function hull(g,L,B,F,o){const N=14,K=[],[side,low,rail,deck]=o.c,st=o.stern||0,sh=o.sheer??.35;
  for(let i=0;i<=N;i++){const t=i/N,z=(t-.5)*L,b=(t>.5?Math.pow(Math.max(0,1-Math.pow((t-.5)*2,o.bow||2.4)),.8):st+(1-st)*Math.pow(Math.max(0,1-Math.pow((.5-t)*2,2.4)),.8))*B/2+.02,y=F+sh*F*Math.pow(Math.abs(t-.5)*2,2)*(t>.5?1.3:.8),r=.12*L*(t>.5?1:-.4)*Math.pow(Math.abs(t-.5)*2,6)*(o.rake??.35);
    K.push([[b*.35,-F*.5,z],[b*.86,.0,z+r*.3],[b*.9,F*.12,z+r*.35],[b,y-.12*F,z+r*.9],[b,y,z+r]])}
  for(let i=0;i<N;i++)for(const e of[-1,1]){const A=K[i].map(p=>[p[0]*e,p[1],p[2]]),C=K[i+1].map(p=>[p[0]*e,p[1],p[2]]),d=[e*(C[3][2]-A[3][2]),.12*L/N,-e*(C[3][0]-A[3][0])];
    for(let k=0;k<4;k++)g.face([A[k],A[k+1],C[k+1],C[k]],k===0?low:k===3?rail:k===1?low:side,d);
    const dy=o.well??.25*F;g.face([[0,A[4][1]-dy,A[4][2]],[A[4][0]*.96,A[4][1]-dy,A[4][2]],[C[4][0]*.96,C[4][1]-dy,C[4][2]],[0,C[4][1]-dy,C[4][2]]],deck,[0,1,0]);
    g.face([[A[4][0]*.96,A[4][1]-dy,A[4][2]],[A[4][0],A[4][1],A[4][2]],[C[4][0],C[4][1],C[4][2]],[C[4][0]*.96,C[4][1]-dy,C[4][2]]],deck,[-d[0],0,-d[2]])}
  if(st){const S=K[0];g.face([[-S[0][0],S[0][1],S[0][2]],[S[0][0],S[0][1],S[0][2]],[S[2][0],S[2][1],S[2][2]],[S[4][0],S[4][1],S[4][2]],[-S[4][0],S[4][1],S[4][2]],[-S[2][0],S[2][1],S[2][2]]],side,[0,0,-1])}return g}
const BOATS={
  man(g,x,y,z,c,sit){if(typeof CROWDFILM!=='undefined'&&FILM.on)return CROWDFILM.still(g,x,y+(sit?.36:0),z,{sit,work:1,c1:c,c2:hex('#3b3f4c'),hat:['cap','fedora','wide'][Math.abs(x*7+z*3|0)%3]});const s=hex('#c99a78'),h=hex('#4a4238');if(!sit)g.box(.3,.75,.24,x,y+.37,z,hex('#3b3f4c'));const u=sit?.1:.75;g.box(.42,.6,.26,x,y+u+.3,z,c).blob(.12,1.15,x,y+u+.74,z,s,s).cyl(.19,.19,.02,x,y+u+.83,z,'y',h,8).cyl(.12,.1,.1,x,y+u+.88,z,'y',h,8)},
  sail(g,P,c){for(const o of[[1,0,.1],[-1,0,-.1]])g.face(P.map(p=>[p[0]+o[0]*.012,p[1],p[2]]),c,o)},
  // a fishing boat of about 28 ft with a low engine house
  motor(k){const g=new Geo(),C=[['#e9e4d2','#3f6d8a'],['#dfe6e2','#4c7a4e'],['#e8dfc4','#a8463a'],['#c9d6dc','#2f4a66']][k%4].map(hex),wd=hex('#a08a68');hull(g,8.4,2.6,.75,{c:[C[0],hex('#7a3a2c'),C[1],wd]});g.box(1.25,.95,1.9,0,1.0,-.7,C[0]).box(1.45,.08,2.15,0,1.5,-.7,C[1]).box(1.27,.3,.9,0,1.2,-.7,hex('#2f3a40')).cyl(.06,.06,1,.4,1.9,-1.2,'y',hex('#3a3632'),7).cyl(.055,.035,3.6,0,2.3,1.5,'y',wd,7).box(1.3,.35,1,0,.72,1.6,hex('#6b5f4c'));
    for(let i=0;i<5;i++)g.blob(.16,1,(i-2)*.24,.62,-2.7+((i*7)%3)*.2,hex('#b99a62'),hex('#8a7146'));BOATS.man(g,-.5,.55,-2.1,hex('#8a4a3a'));if(k%2)BOATS.man(g,.45,.55,.7,hex('#4f5e4a'));return g},
  // the older kind, with one slanting sail
  lateen(k){const g=new Geo(),wd=hex('#a08a68'),cl=hex(k%2?'#d8c39a':'#e6dcc0');hull(g,7.6,2.4,.7,{c:[hex(k%2?'#dfe6e2':'#e9e4d2'),hex('#6a3a2c'),hex(k%2?'#3f6d8a':'#4c7a4e'),wd]});g.cyl(.07,.05,4,0,2.2,.7,'y',wd,7);const a=[0,1.2,3.7],b=[.12,6.6,-2.2];const m=g.m;const d=[a,b],l=Math.hypot(b[1]-a[1],b[2]-a[2]);g.at((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(a[1]-b[1],b[2]-a[2])*1,0,0).cyl(.05,.035,l,0,0,0,'z',wd,6);g.m=m;
    BOATS.sail(g,[a,b,[.5,3.6,-2.5],[.45,1.3,-2.6]],cl);BOATS.man(g,-.4,.5,-2.7,hex('#8a4a3a'));BOATS.man(g,.35,.5,-.6,hex('#5a5f6a'),1);return g},
  skiff(){const g=new Geo(),wd=hex('#a08a68');hull(g,4.4,1.5,.5,{stern:.6,c:[hex('#d9d4c2'),hex('#8a4a38'),hex('#4c7a4e'),wd]});for(const z of[-1,.3])g.box(1.25,.06,.24,0,.4,z,wd);return g},
  // a wooden lumber steamer of the coast: house, bridge and funnel aft, a long deck for the load between two masts
  schooner(){const g=new Geo(),wh=hex('#e8e2d0'),bk=hex('#2a2a2c'),wd=hex('#8f7a5c'),dk=hex('#3a4248');hull(g,52,10.6,3.6,{stern:.55,bow:3.2,sheer:.45,well:.5,c:[bk,hex('#7a3228'),wh,wd]});
    g.box(8,2.6,13,0,4.6,-16,wh).box(8.8,.16,14,0,5.95,-16,wd).box(6.4,2.4,7,0,7.2,-13.6,wh).box(7.6,.15,8.2,0,8.45,-13.6,wd).box(4.4,2.1,2.8,0,9.5,-11.6,wh).box(4.9,.14,3.4,0,10.6,-11.6,wd);for(const e of[-1,1]){for(let i=0;i<6;i++)g.box(.05,.7,.6,e*4.02,5,-21+i*2,dk);for(let i=0;i<3;i++)g.box(.05,.8,.7,e*3.22,7.4,-16+i*2,dk);g.at(e*3.6,9.5,-16.6,0,0,0);hull(g,5,1.6,.6,{c:[wh,wh,wd,wd]});g.home()}
    for(let i=-1;i<2;i++)g.box(1,.8,.05,i*1.3,9.7,-10.18,dk);g.cyl(.95,.95,6.2,0,11.2,-16.4,'y',bk,14).cyl(.98,.98,.9,0,12.3,-16.4,'y',hex('#b3823a'),14);
    for(const z of[15,-6.4]){g.cyl(.3,.18,21,0,13.6,z,'y',wd,9);for(const e of[-1,1])g.at(0,9,z+e*4.6,e*-.62,0,0).cyl(.14,.1,11,0,0,0,'z',wd,7).home();for(const e of[-1,1])for(const u of[-1.6,1.6])g.at(e*2.4,12,z+u/2,0,0,e*.27).box(.04,17,.04,0,0,0,bk).home()}
    for(let i=0;i<4;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++)g.box(1.85,.72,4.6-((i+j)%3)*.2,-3.8+j*1.9,3.85+k*.75,-2+i*4.9-(i===3?.4:0),mix(hex('#c08a5c'),hex('#dcb485'),((i*5+j*3+k*7)%8)/8));
    BOATS.man(g,1.5,5.95+.1,-9.8,hex('#2f3a4c'));BOATS.man(g,-2,3.6,19,hex('#7b5a3a'));return g},
  // a white passenger steamer far out on the run between San Francisco and Los Angeles
  liner(){const g=new Geo(),wh=hex('#ece8dc'),bf=hex('#c9a35c'),dk=hex('#4a5358'),wd=hex('#a08a68');hull(g,118,15,6,{stern:.4,bow:3,c:[wh,hex('#7a3228'),wh,wd]});g.box(13,2.6,80,0,7.4,-4,wh).box(12.6,2.5,66,0,10.1,-4,wh).box(9,2.4,12,0,12.6,22,wh);for(const e of[-1,1])for(let i=0;i<24;i++)g.box(.06,.9,1.2,e*6.54,7.5,-40+i*3.1,dk).box(.06,.9,1.2,e*6.34,10.2,-34+i*2.6,dk);for(const z of[8,-14])g.cyl(1.7,1.7,12,0,17,z,'y',bf,14).cyl(1.75,1.75,1.8,0,22.2,z,'y',hex('#2a2a2c'),14);for(const z of[36,-42])g.cyl(.35,.2,26,0,20,z,'y',wd,8);return g}};
class Boats{
  constructor(w){this.w=w;this.B=[];this.M={};this.t=0;const X=w.d.dx||0,Z=w.d.dz||0,In=(x,z,r=60)=>x>r&&z>r&&x<w.X1-r&&z<w.Z1-r;this.sea=w.part.sea;const wet=(x,z,d=1.1,r=60)=>In(x,z,r)&&w.h(x,z)<this.sea-d;let id=0;
    const add=(kind,x,z,ry,o={})=>{this.B.push({m:this.make(kind,id++),x,z,ry,y:this.sea+(o.y||0),a:id*1.7,...o})};
    const some=(x,z)=>{for(let r=0;r<90;r+=12)for(let a=0;a<6.2;a+=.8){const p=[x+Math.cos(a)*r,z+Math.sin(a)*r];if(wet(...p)&&!this.B.some(b=>Math.hypot(b.x-p[0],b.z-p[1])<13))return p}return null};
    for(const P of PORTS){if(P.pier){for(const[x,z,dx,dz]of w.piers||[])for(const[i,[u,v]]of[[16,4],[-15,-14],[22,-30],[-24,-46]].entries()){const p=some(x+dz*u+dx*v,z-dx*u+dz*v);if(p)add(i>1?'skiff':'motor'+(i+2),p[0],p[1],.6+i,{moor:1})}continue}
      const cx=P.at[0]-X,cz=P.at[1]-Z;if(!In(cx,cz,-300))continue;
      P.moor.forEach(([x,z],i)=>{const p=some(x-X,z-Z);if(p)add(i%4===3?'skiff':'motor'+(i%4),p[0],p[1],-.7+Math.sin(i*9)*.25,{moor:1,early:i%3===0})});
      if(P.ship&&In(P.ship[0]-X,P.ship[1]-Z,40)){const ry=Math.atan2(576,-604);add('schooner',P.ship[0]-X,P.ship[1]-Z,ry,{big:1,days:3})}
      P.round.forEach(([x,z,a,b],i)=>{const q=[];for(let k=0;k<64;k++){const t=k/64*6.2832;q.push([x-X+Math.cos(t)*a*(1+.15*Math.sin(3*t)),z-Z+Math.sin(t)*b])}if(q.every(p=>!In(...p,0)||wet(p[0],p[1],1.3,0)))add(i%2?'lateen'+i:'motor'+i,0,0,0,{q,u:i*17,v:i%2?1.7:2.8})});
      if(P.liner)add('liner',0,P.liner-Z,Math.PI/2,{big:1,liner:1,X0:-X})}
  }
  make(kind,id){const w=this.w,n=kind.replace(/\d+$/,''),k=+(kind.match(/\d+$/)||[0])[0],key=n==='motor'?n+k%4:n==='lateen'?n+(k>>1)%2:n,m0=this.M[key];if(m0){const m=twin(m0,'boat',w.sc,m0.material);m.isPickable=false;return m}const m=this.M[key]=BOATS[n](n==='lateen'?k>>1:k).mesh('boat',w.sc,w.solid);m.isPickable=false;return m}
  step(dt,c){this.t+=dt;const h=SKY.h,t=this.t,D=SKY.day;for(const b of this.B){let on=true,x=b.x,z=b.z,ry=b.ry;
      if(b.q){const n=b.q.length;b.u+=b.v*dt/Math.hypot(b.q[(b.u|0)%n][0]-b.q[((b.u|0)+1)%n][0],b.q[(b.u|0)%n][1]-b.q[((b.u|0)+1)%n][1]);b.u%=n;const i=b.u|0,f=b.u-i,p=b.q[i],q=b.q[(i+1)%n],r=b.q[(i+2)%n];x=p[0]+(q[0]-p[0])*f;z=p[1]+(q[1]-p[1])*f;const a0=Math.atan2(q[0]-p[0],q[1]-p[1]),a1=Math.atan2(r[0]-q[0],r[1]-q[1]);ry=a0+Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0))*f;on=h>4.5&&h<18.5}
      if(b.early)on=!(h>4.5&&h<11);if(b.days)on=(Math.floor(D)%b.days)!==1;
      if(b.liner){on=h>17.2&&h<20;x=b.X0-9000+(h-17.2)/2.8*26000}
      const far=Math.hypot(x-c.x,z-c.z);on=on&&far<(b.liner?16000:b.big?5000:1900);if(b.m.isEnabled()!==on)b.m.setEnabled(on);if(!on)continue;
      const s=b.big?.18:1;b.m.position.set(x,b.y+Math.sin(t*1.1+b.a)*.09*s,z);b.m.rotation.set(Math.sin(t*.9+b.a*2)*.035*s,ry+(b.moor?Math.sin(t*.12+b.a)*.18:0),Math.sin(t*1.25+b.a)*.06*s)}}
}
{const LB=Life.prototype.build,LU=Life.prototype.update,PI=World.prototype.pier;
World.prototype.pier=function(s,lat){const L=this.line,k=Math.sign(lat);PI.call(this,s,lat);let a=null;for(let l=30;l<900&&!a;l+=6){const p=L.off(s,k*l);if(this.h(p[0],p[2])<.6)a=l}if(!a)return;{ // a plank ramp from the end of the deck down to the beach, with a railing
    const q=L.off(s,k*(a-26)),u=L.off(s,k*(a-27)),dx=u[0]-q[0],dz=u[2]-q[2];let r=0;while(r<40&&5.2-r/6>this.h(q[0]+dx*r,q[2]+dz*r)+.05)r+=.5;if(r>2&&r<40){const g=new Geo().at(q[0],0,q[2],0,Math.atan2(dx,dz),0),wd=hex('#8d7b62'),W=[.9,.88,.8],y=t=>5.35-t/6;g.face([[-3,y(0),0],[3,y(0),0],[3,y(r+.4),r+.4],[-3,y(r+.4),r+.4]],wd,[0,1,.1]);for(const e of[-1,1]){g.face([[e*3,y(0),0],[e*3,y(r),r],[e*3,y(r)-.4,r],[e*3,y(0)-.4,0]],wd.map(v=>v*.7),[e,0,0]);g.face([[e*2.9,y(0)+1,0],[e*2.9,y(r)+1,r],[e*2.9,y(r)+.9,r],[e*2.9,y(0)+.9,0]],W,[e,0,0]);for(let t=0;t<=r;t+=2.4)g.box(.1,1,.1,e*2.9,y(t)+.5,t,W).box(.26,y(t)+1,.26,e*2.5,(y(t)-1)/2-.15,t,hex('#4c4238'))}const m=g.home().mesh('wharf',this.sc,this.wood);m.freezeWorldMatrix()}}
  const e=L.off(s,k*(a+230)),b=L.off(s,k*a),l=Math.hypot(e[0]-b[0],e[2]-b[2]);(this.piers??=[]).push([e[0],e[2],(e[0]-b[0])/l,(e[2]-b[2])/l])};
Life.prototype.build=SL.fn(function(){LB.call(this);if(this.w.part.sea!=null)this.boats=new Boats(this.w)},function*(){(yield*SL.f(LB,this,[]));if(this.w.part.sea!=null)this.boats=new Boats(this.w)});
Life.prototype.update=function(dt,train,cam,snd){LU.call(this,dt,train,cam,snd);this.boats?.step(dt,cam)}}
