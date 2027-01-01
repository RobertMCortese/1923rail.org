// Cattails: in patches at the edge of fresh water that stands or runs slowly. None in quick mountain creeks, none in the salt sloughs by the sea and the Bay.
// Where each patch stands is a guess; the kind of water is the rule. Sources: cattails/README.md
'use strict';
{const FRESH=/Watsonville|Harkins|Gallighan|Struve|Hanson/,SALT=/Elkhorn|Moro Cojo|Tembladero|Lagoon|Corcoran/,DELTA=/^(C[A-K]|SK\d|SA\d|W[G-I])$/;
// one clump: long upright leaves that lean out a little, and brown heads on stiff stalks
const clump=(seed,lite)=>{const g=new Geo(),q=rng(seed),lo=hex('#55702f'),hi=hex('#8fa552'),br=hex('#5d3a20'),st=hex('#8a9350');
  for(let i=0,n=lite?7:13;i<n;i++){const a=q()*6.28,x=(q()-.5)*.9,z=(q()-.5)*.9,w=.019+q()*.009,h=1.45+q()*.75,e=.12+q()*.3,b=a+1.57+(q()-.5),C=Math.cos(a)*w,S=Math.sin(a)*w,mx=x+Math.cos(b)*e*.35,mz=z+Math.sin(b)*e*.35,m=h*.62;
    g.face([[x-C,-.3,z-S],[x+C,-.3,z+S],[mx+C*.9,m,mz+S*.9],[mx-C*.9,m,mz-S*.9]],[lo,lo,hi,hi],[0,1,.01]);g.face([[mx-C*.9,m,mz-S*.9],[mx+C*.9,m,mz+S*.9],[x+Math.cos(b)*e,h,z+Math.sin(b)*e]],hi,[0,1,.01])}
  for(let i=0,n=lite?2:3;i<n;i++){const x=(q()-.5)*.7,z=(q()-.5)*.7,h=1.35+q()*.5,a=q()*3.14,C=Math.cos(a)*.012,S=Math.sin(a)*.012;g.face([[x-C,-.3,z-S],[x+C,-.3,z+S],[x+C*.8,h+.1,z+S*.8],[x-C*.8,h+.1,z-S*.8]],st,[0,1,.01]);g.face([[x-C*.8,h+.1,z-S*.8],[x+C*.8,h+.1,z+S*.8],[x,h+.34,z]],st,[0,1,.01]);g.cyl(.021,.019,.2,x,h,z,'y',br,5,false)}
  return g};
// green from spring to fall, straw in winter
const TINT=()=>SKY.season===3?[1.5,1,1.12]:SKY.season===2?[1.28,1,.98]:[1,1,.92];
const F0=Flora.prototype,ug=F0.undergrowth;
F0.undergrowth=SL.fn(function(){ug.call(this);this.cattails()},function*(){(yield*SL.f(ug,this,[]));if(SL.due())yield;(yield*SL.m(this,'cattails',[]))});
F0.cattails=SL.fn(function(){const W=this.w,L=W.line,d=W.d,key=W.part.key||'',R=rng(1907),lite=!!MEM.lite,reach=lite?130:240,by=new Map();this.reeds=0;if(!d.streams&&!(d.lakes||[]).length)return;
  const ok=(x,z,y)=>{if(x<30||z<30||x>W.X1-30||z>W.Z1-30)return false;const h=W.h(x,z);return h>y-.5&&h<y+.3&&W.s2(W.td,x,z)>7.5&&W.s2(W.rd,x,z)>2.5&&!W.life.at(x,z)&&!this.isHouse(x,z)};
  const put=(x,z,y)=>{if(!ok(x,z,y))return;const k=(x/120|0)*1000+(z/120|0);let A=by.get(k);if(!A)by.set(k,A={x:(x/120|0)*120+60,z:(z/120|0)*120+60,M:[[],[]],C:[[],[]],p:[x,y,z]});const v=R()<.5?0:1,s=.8+R()*.4,f=.82+R()*.34;A.M[v].push(...BABYLON.Matrix.Compose(V(s*1.15,s*(.9+R()*.25),s*1.15),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,Math.max(W.h(x,z),y-.3),z)).asArray());A.C[v].push(f,f,f*.96,1);this.reeds++};
  // out from the middle of the water to where it is ankle deep
  const edge=(x,z,ux,uz,far,y)=>{for(let o=far*.45;o<far+5;o+=.5)if(W.h(x+ux*o,z+uz*o)>y-.3)return o;return 0};
  const fringe=(x,z,ux,uz,far,y,n)=>{const e=edge(x,z,ux,uz,far,y);if(!e)return;for(let k=0;k<n;k++){const o=e+(R()-.62)*2.2,t=(R()-.5)*1.4;put(x+ux*o-uz*t,z+uz*o+ux*t,y)}};
  for(let ci=0;ci<W.streams.length;ci++){const c=W.streams[ci];if(!c||c.length<30||c[0].length<3)continue;const name=(d.streams?.[ci]?.name)||'';if(SALT.test(name))continue;
    for(let i=12;i<c.length-12;i++){const a=c[i],b=c[i+1],y=a[1];if(y<1.35&&!FRESH.test(name)&&!DELTA.test(key))continue;if(W.away(a[0],a[2])>reach)continue;
      const run=Math.hypot(c[i+12][0]-c[i-12][0],c[i+12][2]-c[i-12][2])||1,sl=Math.abs(c[i+12][1]-c[i-12][1])/run;if(sl>.0035)continue;
      const l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l,hw=7.6*(a[3]||1),want=.56+sl*50;
      for(const k of[-1,1]){if(noise(i*l/46+ci*17,k*9+ci*5+40)<want)continue;for(let t=0;t<l;t+=lite?1.8:1.1){const u=t/l;fringe(a[0]+(b[0]-a[0])*u,a[2]+(b[2]-a[2])*u,nx*k,nz*k,hw,y+(b[1]-y)*u,lite?1:2)}}}}
  for(const[x,z,y,rx,rz]of d.lakes||[]){if(y<1.35&&!DELTA.test(key))continue;const n=Math.ceil(6.283*Math.max(rx,rz)/(lite?1.8:1.1));for(let i=0;i<n;i++){const a=i/n*6.283,ux=Math.cos(a),uz=Math.sin(a),far=1/Math.hypot(ux/rx,uz/rz);if(W.away(x+ux*far,z+uz*far)>reach||noise(a*far/46+x,z/50)<.5)continue;fringe(x,z,ux,uz,far*1.1,y,lite?1:2)}}
  if(!this.reeds)return;const mat=this.reedMat=W.mat('cattail',{diffuseColor:new BABYLON.Color3(...TINT())}),G=[clump(31,lite),clump(47,lite)];
  for(const A of by.values())A.M.forEach((M,v)=>{if(!M.length)return;const m=G[v].mesh('cattails',this.sc,mat);W.inst(m,M,A.C[v]);this.extra.push({m,x:A.x,z:A.z,r:lite?260:460,p:A.p,n:A.C[v].length/4})})},function*(){const W=this.w,L=W.line,d=W.d,key=W.part.key||'',R=rng(1907),lite=!!MEM.lite,reach=lite?130:240,by=new Map();this.reeds=0;if(!d.streams&&!(d.lakes||[]).length)return;
  const ok=(x,z,y)=>{if(x<30||z<30||x>W.X1-30||z>W.Z1-30)return false;const h=W.h(x,z);return h>y-.5&&h<y+.3&&W.s2(W.td,x,z)>7.5&&W.s2(W.rd,x,z)>2.5&&!W.life.at(x,z)&&!this.isHouse(x,z)};
  const put=(x,z,y)=>{if(!ok(x,z,y))return;const k=(x/120|0)*1000+(z/120|0);let A=by.get(k);if(!A)by.set(k,A={x:(x/120|0)*120+60,z:(z/120|0)*120+60,M:[[],[]],C:[[],[]],p:[x,y,z]});const v=R()<.5?0:1,s=.8+R()*.4,f=.82+R()*.34;A.M[v].push(...BABYLON.Matrix.Compose(V(s*1.15,s*(.9+R()*.25),s*1.15),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,Math.max(W.h(x,z),y-.3),z)).asArray());A.C[v].push(f,f,f*.96,1);this.reeds++};
  // out from the middle of the water to where it is ankle deep
  const edge=(x,z,ux,uz,far,y)=>{for(let o=far*.45;o<far+5;o+=.5)if(W.h(x+ux*o,z+uz*o)>y-.3)return o;return 0};
  const fringe=(x,z,ux,uz,far,y,n)=>{const e=edge(x,z,ux,uz,far,y);if(!e)return;for(let k=0;k<n;k++){const o=e+(R()-.62)*2.2,t=(R()-.5)*1.4;put(x+ux*o-uz*t,z+uz*o+ux*t,y)}};
  for(let ci=0;ci<W.streams.length;ci++){if(SL.due())yield;{const c=W.streams[ci];if(!c||c.length<30||c[0].length<3)continue;const name=(d.streams?.[ci]?.name)||'';if(SALT.test(name))continue;
    for(let i=12;i<c.length-12;i++){if(SL.due())yield;{const a=c[i],b=c[i+1],y=a[1];if(y<1.35&&!FRESH.test(name)&&!DELTA.test(key))continue;if(W.away(a[0],a[2])>reach)continue;
      const run=Math.hypot(c[i+12][0]-c[i-12][0],c[i+12][2]-c[i-12][2])||1,sl=Math.abs(c[i+12][1]-c[i-12][1])/run;if(sl>.0035)continue;
      const l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l,hw=7.6*(a[3]||1),want=.56+sl*50;
      for(const k of[-1,1]){if(SL.due())yield;{if(noise(i*l/46+ci*17,k*9+ci*5+40)<want)continue;for(let t=0;t<l;t+=lite?1.8:1.1){if(SL.due())yield;{const u=t/l;fringe(a[0]+(b[0]-a[0])*u,a[2]+(b[2]-a[2])*u,nx*k,nz*k,hw,y+(b[1]-y)*u,lite?1:2)}}}}}}}}
  for(const[x,z,y,rx,rz]of d.lakes||[]){if(SL.due())yield;{if(y<1.35&&!DELTA.test(key))continue;const n=Math.ceil(6.283*Math.max(rx,rz)/(lite?1.8:1.1));for(let i=0;i<n;i++){if(SL.due())yield;{const a=i/n*6.283,ux=Math.cos(a),uz=Math.sin(a),far=1/Math.hypot(ux/rx,uz/rz);if(W.away(x+ux*far,z+uz*far)>reach||noise(a*far/46+x,z/50)<.5)continue;fringe(x,z,ux,uz,far*1.1,y,lite?1:2)}}}}
  if(!this.reeds)return;const mat=this.reedMat=W.mat('cattail',{diffuseColor:new BABYLON.Color3(...TINT())}),G=[clump(31,lite),clump(47,lite)];
  for(const A of by.values()){if(SL.due())yield;A.M.forEach((M,v)=>{if(!M.length)return;const m=G[v].mesh('cattails',this.sc,mat);W.inst(m,M,A.C[v]);this.extra.push({m,x:A.x,z:A.z,r:lite?260:460,p:A.p,n:A.C[v].length/4})})}});
const ts=World.prototype.toSeason;World.prototype.toSeason=function(){ts.call(this);this.flora.reedMat?.diffuseColor.set(...TINT())}}
