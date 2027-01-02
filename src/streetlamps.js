// Street lamps in the towns and cities, as they stood in 1923: iron standards with globes in the business streets, a bulb on a gooseneck bracket on a wooden pole
// in the other streets, and in San Francisco gas lamps beside the electric ones. The streets of San Francisco's cable and streetcar lines have their own lamps (cable.js, hpo.js).
// On record (Pacific Service Magazine, archive.org): San Francisco had 7,795 gas lamps, 3,401 arc lamps and 261 electroliers in 1913, and still 4,300 gas lamps in 1927; Oakland's main
// streets and Sacramento's business streets had electroliers by 1912 and 1914; suburbs and residence streets had tungsten lamps on goosenecks. St. Helena's standards of 1913 carried three lights.
// Guesses: where each lamp stood, their spacing, which San Francisco streets still had gas, the shapes and colours, and that the other towns followed the same pattern.
'use strict';
const SLAMP={none:[0,0,0,0],
  // metres between lamps in a business street and elsewhere, how far from the rails they stand, and how many buildings make a town: [within about 90 m, within about 210 m]
  gap:[34,62],far:[720,230],town:[7,34],
  sf:(X,Z)=>X<-34700&&Z>70000,gas:(X,Z)=>noise(X/420+7,Z/420+3)*.75+hash(X/130|0,Z/130|0)*.25<.5,
  W:{iron:[1,.8,.52],pole:[1,.78,.48],gas:[.93,1,.7]},
  models(){const ir=hex('#2c3a33'),gl=hex('#f3ead0'),wd=hex('#5b4735'),en=hex('#dfe3dc'),dk=hex('#33302c'),iron=new Geo(),gas=new Geo(),pole=new Geo();
    iron.cyl(.17,.13,.6,0,.28,0,'y',ir,8).cyl(.075,.055,3.1,0,2.1,0,'y',ir,8).box(1.1,.05,.05,0,3.3,0,ir).cyl(.05,.05,.5,0,3.85,0,'y',ir,6);for(const e of[-1,1])iron.cyl(.07,.1,.12,e*.52,3.38,0,'y',ir,8).blob(.16,1.1,e*.52,3.6,0,gl,gl);iron.cyl(.08,.12,.1,0,4.12,0,'y',ir,8).blob(.2,1.12,0,4.4,0,gl,gl);
    gas.cyl(.13,.09,.5,0,.23,0,'y',ir,8).cyl(.055,.04,2.3,0,1.6,0,'y',ir,8).box(.62,.035,.035,0,2.5,0,ir).cyl(.05,.1,.12,0,2.8,0,'y',ir,8).cyl(.1,.19,.46,0,3.09,0,'y',gl,4).cone(.25,.2,0,3.32,0,ir,ir,4).cyl(.05,.05,.12,0,3.55,0,'y',ir,6);
    pole.cyl(.14,.1,7.6,0,3.5,0,'y',wd,7).box(1.3,.1,.1,0,6.9,0,wd);const P=[[.08,5.2],[.3,5.75],[.75,6],[1.2,5.95],[1.42,5.7]];for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],l=Math.hypot(c-a,d-b);pole.at(0,(b+d)/2,(a+c)/2,0,0,0);pole.m=BABYLON.Matrix.RotationX(-Math.atan2(d-b,c-a)).multiply(pole.m);pole.box(.045,.045,l+.03,0,0,0,dk)}pole.home();
    pole.cyl(.3,.07,.12,0,5.62,1.42,'y',en,10).blob(.085,1.2,0,5.52,1.42,gl,gl);
    return{iron:[iron,[[0,4.4,0,1.5],[-.52,3.6,0,1],[.52,3.6,0,1]],7.5,.34],gas:[gas,[[0,3.1,0,1.5]],5,.24],pole:[pole,[[0,5.5,1.42,1.7]],8,.42]}}
};
{const W0=World.prototype,cab=w=>!!(w.part.cable||w.part.city),SQ=Math.hypot;
// every street as a row of short pieces on a grid, each with half the width of its roadway; rails likewise
const pieces=w=>{const T=w.town_,L=w.line,m=new Map(),S=World.street,put=(k,a,b,h,o)=>{const x0=Math.min(a[0],b[0])-14,x1=Math.max(a[0],b[0])+14,z0=Math.min(a[1],b[1])-14,z1=Math.max(a[1],b[1])+14;for(let i=x0>>5;i<=x1>>5;i++)for(let j=z0>>5;j<=z1>>5;j++){const q=i*65536+j;let A=m.get(q);if(!A)m.set(q,A=[]);A.push([a,b,h,k,o])}};
  const own=[],add=(f,h,s0,s1,o)=>{let p=null;for(let s=s0;s<=s1;s+=5){const q=f(s),c=[q[0],q[2]];if(p)put(1,p,c,h(s),o);p=c}};
  for(const r of T.roads){if(r.k==='path')continue;for(let i=1;i<r.P.length;i++){const a=r.P[i-1],b=r.P[i];if(w.part.main&&w.onMain(...a,0)&&w.onMain(...b,0))continue;put(1,a,b,r.W/2,r)}}
  // the street the line itself runs in
  if(cab(w)){const E=S.lane(w);add(s=>E.off(s,S.M(w,s)),s=>S.H(w,s),1,E.len-1,w);for(const R of World.cab.rows||[])for(let i=1;i<R.length;i++)put(1,...[R[i-1],R[i]].map(p=>[p[0]-w.d.dx,p[1]-w.d.dz]),6.9,R)}
  else{const M=w.part.main,Y=World.mainOf?.[w.part.key];if(M){w.onMain(0,0);const Q=w.mainLine||L,h=s=>{if(!M.half.length)return M.half;let v=M.half[0][1];for(const[a,b]of M.half)if(s>=a)v=b;return v};own.push({f:s=>Q.off(s,0),h,a:M.a+1,b:Math.min(M.b,Q.len-2),stop:s=>s>M.walk||w.inBridge(s,10)||!!M.dirt?.some(([a,b])=>s>=a-3&&s<b+5)||!!M.open&&s>=M.open[0]-3&&s<M.open[1]+3})}
    for(const[a,b,c,h]of Y||[])own.push({f:s=>L.off(s,c),h:()=>h,a:a+1,b,stop:s=>w.inBridge(s,10)});
    if(!M&&!Y&&w.part.electric){let a=null;for(let s=5;s<L.len;s+=5){const on=w.inStreet(s)&&s+5<L.len;if(on)a??=s;else if(a!=null){if(s-a>40)own.push({f:s=>L.off(s,0),h:()=>7.2,a,b:s-5,soft:1,stop:s=>w.inBridge(s,10)});a=null}}}
    for(const o of own)add(o.f,o.h,o.a,o.b,o)}
  for(const q of[L,...(w.steam||[]).map(q=>q.L)])if(q)for(let i=1;i<q.n;i++)put(0,[q.x[i-1],q.z[i-1]],[q.x[i],q.z[i]],0,q);
  // how far a spot is from the nearest roadway's edge (minus: on it) and from the nearest rail; 'not' leaves one street out
  const near=(x,z,not)=>{let e=99,t=99;for(const[a,b,h,k,o]of m.get((x>>5)*65536+(z>>5))||[]){if(o===not)continue;const X=b[0]-a[0],Z=b[1]-a[1],u=clamp(((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z||1),0,1),d=SQ(x-a[0]-X*u,z-a[1]-Z*u);if(k)e=Math.min(e,d-h);else t=Math.min(t,d)}return[e,t]};return{near,own}};
W0.lampSites=function(){const w=this,T=w.town_,lite=MEM.lite?1:0,out=w.lampAt=[];if(!T?.roads||!T.boxes)return;const{near,own}=pieces(w),{dx=0,dz=0}=w.d,far=SLAMP.far[lite]**2,D=new Map(),k=lite?.6:1;
  // how built up it is, counted from the ground plans of the buildings
  for(const b of T.boxes)if(b[3]*b[4]>6&&b[5]!=='lamp'){const q=(b[0]/60|0)*4096+(b[1]/60|0);D.set(q,(D.get(q)||0)+1)}const memo=new Map(),built=(x,z,r)=>{const i=x/60|0,j=z/60|0,q=(i*4096+j)*8+r;let n=memo.get(q);if(n===undefined){n=0;for(let a=i-r;a<=i+r;a++)for(let b=j-r;b<=j+r;b++)n+=D.get(a*4096+b)||0;memo.set(q,n)}return n};
  const shops=new Map();for(const h of[...w.lots().map(q=>({x:q[0],z:q[1]})),...(T.shops||[])]){const q=(h.x/50|0)*4096+(h.z/50|0);shops.set(q,(shops.get(q)||0)+1)}/* where a city's rows stand six storeys and more, that is its business district */for(const A of T.tops?.values()||[])for(const b of A)if(b[3]&&!b.sl&&b[5]-w.h(b[0],b[1])>19){b.sl=1;const q=(b[0]/50|0)*4096+(b[1]/50|0);shops.set(q,(shops.get(q)||0)+1)}const biz=(x,z)=>{let n=0;const i=x/50|0,j=z/50|0;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)n+=shops.get(a*4096+b)||0;return n>=5};
  // the poles that carry the trolley wire stand at the kerb too
  const wire=new Map();if(w.part.electric&&!cab(w))for(let n=45;n<w.line.len-5;n+=45){const s=w.poleAt(n),l=w.wlat(s);for(const e of w.inStreet(s,20)?[-1,1]:[1]){const q=w.line.off(s,e*l),c=(q[0]>>5)*65536+(q[2]>>5);wire.has(c)?wire.get(c).push(q):wire.set(c,[q])}}
  const pole=(x,z)=>{for(let i=(x-2)>>5;i<=(x+2)>>5;i++)for(let j=(z-2)>>5;j<=(z+2)>>5;j++)for(const q of wire.get(i*65536+j)||[])if(SQ(q[0]-x,q[2]-z)<1.4)return true;return false};
  const G=new Map(),crowd=(x,z,r)=>{for(let i=(x-r)/64|0;i<=((x+r)/64|0);i++)for(let j=(z-r)/64|0;j<=((z+r)/64|0);j++)for(const q of G.get(i*4096+j)||[])if(SQ(q[0]-x,q[1]-z)<r)return true;return false};
  // The rules. A lamp stands on the sidewalk just behind the kerb of its own street, and never on any roadway, sidewalk crossing, rail, bridge, platform or building, in water, against a trolley pole, or close to another lamp
  const ok=(x,z,o)=>{if(x<40||z<40||x>w.X1-40||z>w.Z1-40||w.near2(x,z)>far)return false;const[e,t]=near(x,z,null);if(e<.4||t<2.6||near(x,z,o)[0]<1.1)return false;if(w.s2(w.cd,x,z)<9.5||w.atDepot(x,z,1)&&!w.part.electric||pole(x,z)||!T.free(x,z,0,[.35,.35]))return false;return !(w.part.sea!=null&&w.h(x,z)<1.4)};
  const lamp=(x,z,ry,y,o)=>{if(built(x,z,1)<SLAMP.town[0]*k||built(x,z,3)<SLAMP.town[1]*k)return 0;const b=biz(x,z),g=SLAMP.gap[b?0:1]*(lite?1.4:1);if(crowd(x,z,g*.62)||!ok(x,z,o))return 0;const X=x+dx,Z=z+dz,q=[x,z,ry,y??w.h(x,z)+.08,b?(typeof HORRD!=='undefined'&&HORRD.twin(X,Z)?'twin':'iron'):SLAMP.sf(X,Z)&&SLAMP.gas(X,Z)?'gas':'pole'],c=(x/64|0)*4096+(z/64|0);out.push(q);G.has(c)?G.get(c).push(q):G.set(c,[q]);T.claim(x,z,0,[.15,.15],'lamp');w.noTree.push([x,z,1.6]);return 1};
  // along one street: a lamp at each corner first, then the space between them, on alternate sides
  const walk=(at,len,off,o,stop)=>{const cut=[];let a=null;for(let s=0;s<=len;s+=2){const[x,z]=at(s),hit=near(x,z,o)[0]<.5||stop?.(s);if(hit)a??=s;else if(a!=null){cut.push([a,s]);a=null}}if(a!=null)cut.push([a,len]);let u=0;const B=[];for(const[p,q]of cut){if(p-u>9)B.push([u,p]);u=q}if(len-u>9)B.push([u,len]);
    const set=(s,e)=>{for(const v of[0,1.8,-1.8,3.6,-3.6,5.4,-5.4]){const p=at(clamp(s+v,.5,len-.5)),h=off(s+v),x=p[0]+p[3]*e*h,z=p[1]-p[2]*e*h;if(lamp(x,z,Math.atan2(-p[3]*e,p[2]*e),p[4],o))return 1}return 0};
    let n=0;for(const[p,q]of B){const e=(n++&1)*2-1;set(p+2.4,e)||set(p+2.4,-e);set(q-2.4,-e)||set(q-2.4,e)}
    for(const[p,q]of B){const c=at((p+q)/2),g=SLAMP.gap[biz(c[0],c[1])?0:1],m=Math.round((q-p)/g);for(let i=1;i<m;i++){const e=(i&1)*2-1,s=p+(q-p)*i/m;set(s,e)||set(s,-e)}}};
  for(const o of own)walk(s=>{s+=o.a;const p=o.f(s),a=o.f(s-1),b=o.f(s+1),l=SQ(b[0]-a[0],b[2]-a[2])||1;return[p[0],p[2],(b[0]-a[0])/l,(b[2]-a[2])/l,o.soft?null:p[1]+.02]},o.b-o.a,s=>o.h(s+o.a)+(o.soft?1.2:.55),o,s=>o.stop(s+o.a));
  for(const r of T.roads){if(r.k==='path'||r.k==='fourth'||r.k==='lane'||r.lane||r.W<4.3||r.P.length<3)continue;const S=[0];for(let i=1;i<r.P.length;i++)S.push(S[i-1]+SQ(r.P[i][0]-r.P[i-1][0],r.P[i][1]-r.P[i-1][1]));const len=S[S.length-1];if(len<24||!r.P.some((p,i)=>i%6===0&&built(p[0],p[1],1)>=SLAMP.town[0]*k))continue;
    let j=0;const seg=s=>{while(j<S.length-2&&S[j+1]<s)j++;while(j>0&&S[j]>s)j--;return j};
    walk(s=>{const i=seg(s),a=r.P[i],b=r.P[i+1],l=S[i+1]-S[i]||1,t=(s-S[i])/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l,null]},len,()=>r.W/2+(r.k==='street'?.85:1.15),r,s=>{const i=seg(s);return r.br[i]||r.br[i+1]||w.part.main&&w.onMain(r.P[i][0],r.P[i][1],0)})}};
const tw=W0.towns;W0.towns=function(){tw.call(this);this.lampSites()};
// Trees give way to a lamp as they do to the telegraph wire (surface.js cuts the leaves and twigs): each lamp is [x, z, ground, height to clear]
const trim=(w,x,z,y,h)=>{const m=w.lampTrim??=new Map(),k=(x>>4)*65536+(z>>4),q=[x,z,y,h];m.has(k)?m.get(k).push(q):m.set(k,[q])};
Flora.prototype.lampBy=function(r){const m=this.w.lampTrim,K=this.kinds[r[4]];if(!m)return SLAMP.none;const R=K.w*r[3]*.6+2.6,n=Math.ceil(R/16),a=r[0]>>4,b=r[2]>>4;let o=SLAMP.none,d=R;for(let i=a-n;i<=a+n;i++)for(let j=b-n;j<=b+n;j++)for(const q of m.get(i*65536+j)||[]){const e=SQ(q[0]-r[0],q[1]-r[2]);if(e<d){d=e;o=q}}return o};
const st=Lamps.prototype.stations;Lamps.prototype.stations=function(){const w=this.w,A=w.lampAt,me=this.mesh;this.mesh=function(L,t){if(!t)for(const q of L)if(!q[7])trim(w,q[0],q[2],w.h(q[0],q[2]),q[1]-w.h(q[0],q[2])+.9);return me.call(this,L,t)};try{st.call(this)}finally{delete this.mesh}if(!A?.length)return;const K=SLAMP.models(),C=new Map(),P=[];
  for(const[x,z,ry,y,k]of A){const q=(x/300|0)+','+(z/300|0)+','+k;let c=C.get(q);if(!c)C.set(q,c={k,x:((x/300|0)+.5)*300,z:((z/300|0)+.5)*300,M:[]});c.M.push(...BABYLON.Matrix.RotationY(ry).multiply(BABYLON.Matrix.Translation(x,y,z)).asArray());
    {const e=k==='pole'?.75:0;trim(w,x+e*Math.sin(ry),z+e*Math.cos(ry),y,k==='pole'?6.6:k==='iron'||k==='twin'?5.4:4.1)}const[,G,r,f]=K[k],W=SLAMP.W[k],s=Math.sin(ry),o=Math.cos(ry);for(const[a,b,c,d]of G)P.push([x+a*o+c*s,y+b,z-a*s+c*o,d,...W,0]);const m=G[0][2]*.8;P.push([x+m*s,Math.max(w.h(x+m*s,z+m*o)+.12,y-w.h(x,z)>.15?y+.05:-99),z+m*o,r,...W.map(v=>v*f),1])}
  for(const c of C.values()){const m=K[c.k][0].mesh('streetlamps',this.sc,w.solid);w.inst(m,c.M);m.isPickable=false;m.freezeWorldMatrix();w.town_.groups.push({m,x:c.x,z:c.z,r:MEM.lite?320:560})}this.mesh(P)};
}
