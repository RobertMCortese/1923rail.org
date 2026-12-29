// The railroad's own bridges. Each crossing is built as the record shows it for about 1923: steel girders, trusses and their piers, timber
// trestle, or a plain bank of earth with a culvert where the old trestle had been filled in. Lengths are in feet, as the sources give them.
'use strict';
const RAILS={
  // [metres round the loop at the middle of the gap, where the structure sits in it, its parts in the direction of travel from Los Gatos, extras, how sure, source]
  // where: 'c' centred, 'e' against the far end, a number: metres round the loop at the middle of part `on`
  list:[
    [2000,'c',[['trestle',42],['deck',[70],'tall'],['trestle',43]],{},'type, two tall piers and date; lengths estimated','https://www.santacruztrains.com/2017/10/bridges-lower-los-gatos-creek.html'],
    [7047,'c',[['deck',[67,67]]],{},'type; lengths estimated','https://www.santacruztrains.com/2017/12/bridges-upper-los-gatos-creek.html'],
    [7495,'c',[['deck',[85,85,85],'hex']],{},'type and two six-sided piers; lengths estimated','(same page)'],
    [9766,'c',[['deck',[60],'hex'],['trestle',56]],{},'type and single six-sided pier; lengths estimated','(same page)'],
    [10824,'c',[['deck',[67,67,67],'hex']],{},'type and two six-sided piers; lengths estimated','(same page)'],
    [11288,'c',[['deck',[45,50,45],'round']],{},'type and round piers; lengths estimated','(same page)'],
    [13395,'c',[['trestle',80]],{walk:2},'type, footpaths on both sides','https://www.santacruztrains.com/2018/04/bridges-summit-area.html'],
    [27523,'c',[['trestle',55],['under','warren',115,8],['deck',[45]],['trestle',30]],{},'245 feet, types and order of parts','https://www.santacruztrains.com/2018/08/bridges-zayante-creek.html'],
    [28670,'c',[['trestle',65],['under','warren',205,12],['trestle',65]],{},'335 feet, steel truss on two concrete piers, short trestles','(same page)'],
    [30728,'s',[['deck',[50]],['through',[216],8]],{},'type and date 1908 to 1909, girder over Pipeline Road; lengths estimated','https://www.santacruztrains.com/2018/09/bridges-felton-area.html'],
    [34849,'c',[['trestle',62],['deck',[34]],['trestle',70],['deck',[34]],['trestle',62]],{},'262 feet, girders over two roads','https://www.santacruztrains.com/2019/12/bridges-shady-gulch.html'],
    [41416,'e',[['deck',[62]],['through',[120,120],6]],{walk:-1,river:1},'305 feet, types, spans, piers, 1904 to 1905; side of the footbridge read from a photo','https://www.santacruztrains.com/2020/12/bridges-san-lorenzo-river-mouth.html'],
    [42275,'c',[['trestle',282]],{},'282 feet, 18 pile bents, 1911','https://www.santacruztrains.com/2022/12/bridges-woods-lagoon.html'],
    [43158,'c',[],{},'filled, with a culvert','https://www.santacruztrains.com/2024/08/bridges-live-oak-area.html'],[43383,'c',[],{},'filled, with a culvert','(same page)'],
    [44867,'c',[['trestle',240]],{},'timber trestle shortened by banks; may have been concrete by the end of the 1920s','(same page)'],[45496,'c',[],{},'no bridge here in the 2012 list','RTC'],
    [47087,'c',[['trestle',100],['under','pratt',149,7,'stone'],['trestle',335]],{on:1,walk:1,clean:1},'types, lengths and piers of 1903 to 1904','https://www.santacruztrains.com/2018/01/bridges-soquel-creek.html'],
    [48923,'c',[['trestle',53]],{},'road underpass; the rest is a bank','RTC'],[49166,'c',[],{},'no bridge here in the 2012 list','RTC'],[50296,'c',[],{},'no bridge here in the 2012 list','RTC'],[50474,'c',[],{},'no bridge here in the 2012 list','RTC'],
    [52076,'c',[['trestle',142]],{},'length of the bridge that replaced it in 1948; timber is a guess','RTC'],[52260,'c',[['trestle',231]],{},'length of the bridge that replaced it; timber is a guess','RTC'],
    [52882,'c',[['trestle',218]],{},'218 feet; timber is a guess','RTC'],[52789,'c',[['trestle',60]],{},'over the county road, before the girder of 1925','RTC'],
    [54778,'c',[['trestle',240]],{},'240 feet','RTC'],[55031,'c',[],{},'no bridge here in the 2012 list','RTC'],[55901,'c',[['trestle',240]],{},'240 feet','RTC'],
    [58074,'c',[['trestle',340]],{},'340 feet; steel came in 1927','RTC'],[58823,'c',[['trestle',160]],{},'about 160 feet','RTC'],[59098,'c',[],{},'no bridge here in the 2012 list','RTC'],[59383,'c',[['trestle',15]],{},'15 feet, 1916','RTC'],[59733,'c',[],{},'no bridge here in the 2012 list','RTC'],
    [63040,'c',[['trestle',90]],{},'90 feet','RTC'],[65423,'c',[['trestle',195]],{},'slough trestle; which slough is uncertain','RTC'],[66245,'c',[['trestle',120]],{},'length estimated','RTC'],
    [70906,'c',[['trestle',94],['half',[60,60,60,60,60]],['trestle',177]],{on:1},'five 60-foot girders of 1906 between timber trestles','RTC'],
    [80246,'c',[['trestle',104]],{},'timber trestle kept when others were filled','https://www.santacruztrains.com/2025/11/railroad-southern-pacifics-pajaro-branch.html'],
    [84850,'c',[['under','howe',87.5,7],['under','howe',87.5,7],['under','howe',87.5,7],['under','howe',87.5,7],['trestle',82]],{},'432 feet: four trusses of 87.5 feet on concrete piers, trestle on the east','(same page)'],
    [94560,'c',[['deck',[48,48,48]]],{},'guess: no record found'],[99056,'c',[['deck',[58,58,58]]],{},'guess: no record found'],[114701,'c',[['deck',[52,52,52]]],{},'guess: no record found'],[152795,'c',[['deck',[66,66,66]]],{},'guess: no record found']],
  // Street and freeway cuts that came later: The Alameda's underpass, Interstate 280, Hamilton Avenue, Highway 85. In 1928 every street in San Jose still crossed the
  // rails on the level: https://files.cpuc.ca.gov/LegacyCPUCDecisionsAndResolutions/Decisions/Decisions_D11601_to_D25900/D20559_19281205_A14948.pdf
  cuts:[[154166,260],[155741,620],[158800,420],[163500,420]],
  RTC:'https://sccrtc.org/wp-content/uploads/2012/12/SCCRTC%20Final%20Bridge%20Report.pdf',
  len(p){return(Array.isArray(p[1])?p[1].reduce((a,b)=>a+b,0):p[0]==='under'?p[2]:p[1])*.3048}};

class RailBridges{
  constructor(w){this.w=w;const L=w.line,B0=w.part.base,D=w.d;this.runs=[];this.fills=[];if(!D.rail0)D.rail0=D.bridges.map(b=>[...b]);const LOOP=168100.96;
    const near=(b,g)=>{const m=(b[0]+b[1])/2+B0,d=B0>=2e5||g>=2e5?g-m:((g-m)%LOOP+LOOP*1.5)%LOOP-LOOP/2;return Math.abs(d)<(b[1]-b[0])/2+8};
    if(B0<2e5)for(const[g,r]of RAILS.cuts){const s=((g-B0)%LOOP+LOOP)%LOOP;if(s>0&&s<L.len)this.level(L.at(s),r)}
    const gaps=[];for(const b of D.rail0.map(b=>this.gap(b)).sort((p,q)=>p[0]-q[0])){const l=gaps[gaps.length-1];if(l&&b[0]<l[1]+7)l[1]=Math.max(l[1],b[1]);else gaps.push(b)}
    for(const b of gaps){const S=RAILS.list.filter(e=>near(b,e[0]));if(!S.length){this.runs.push({a:b[0],b:b[1],parts:[['trestle',(b[1]-b[0])/.3048]],o:{}});continue}
      const R=[];for(const e of S){const P=e[2];if(!P.length)continue;const n=P.reduce((s,p)=>s+RAILS.len(p),0),o=e[3],mid=((e[0]-B0)%LOOP+LOOP*1.5)%LOOP-LOOP/2;let a;if(e[1]==='e')a=b[1]-n;else if(e[1]==='s')a=b[0];else if(o.on!=null)a=mid-P.slice(0,o.on).reduce((s,p)=>s+RAILS.len(p),0)-RAILS.len(P[o.on])/2;else a=mid-n/2;R.push({a,b:a+n,parts:P,o,river:o.river})}
      R.sort((p,q)=>p.a-q.a);let c=b[0]-6;for(const r of R){if(r.a>c+.5)this.fills.push([c,r.a]);c=r.b;this.runs.push(r)}if(b[1]+6>c+.5)this.fills.push([c,b[1]+6]);
      for(const r of R){if(r.river)this.river(r);if(r.o.clean)this.clean(r)}}
    D.bridges=this.runs.map(r=>[r.a,r.b]).filter(r=>r[1]>0&&r[0]<L.len);this.bank()}
  // the whole length over which the ground lies below the track bed
  gap(b){const w=this.w,L=w.line,low=s=>{if(s<2||s>L.len-2)return false;const p=L.at(s);return p.y-w.h(p.x,p.z)>1.7};let[a,c]=b;while(low(a-3))a-=3;while(low(c+3))c+=3;while(a<c-20&&!low(a))a+=2;while(c>a+20&&!low(c))c-=2;return[a-1,c+1]}
  // The old beach photographs show the San Lorenzo running close under the Seabright cliff with sand on the Casino side. The survey grid has it farther
  // west, so the bed is eased over, only near the bridge.
  river(r){const w=this.w,L=w.line,D=w.d,{cell:c,nx,nz}=D;if(D.moved)return;D.moved=1;const s0=r.a,p=L.at(s0),K=[[-70,-70],[-42,10],[24,73],[96,96]],inv=u=>{if(u<=-70||u>=96)return u;for(let i=1;i<K.length;i++)if(u<=K[i][1])return K[i-1][0]+(u-K[i-1][1])/(K[i][1]-K[i-1][1])*(K[i][0]-K[i-1][0]);return u},fwd=u=>{if(u<=-70||u>=96)return u;for(let i=1;i<K.length;i++)if(u<=K[i][0])return K[i-1][1]+(u-K[i-1][0])/(K[i][0]-K[i-1][0])*(K[i][1]-K[i-1][1]);return u},
      ease=v=>{const t=clamp((Math.abs(v)-50)/170,0,1);return 1-t*t*(3-2*t)},H0=w.H.slice(),C0=w.cd.slice(),get=(A,x,z)=>{const a=clamp(x/c,0,nx-1.01),b=clamp(z/c,0,nz-1.01),i=a|0,j=b|0,u=a-i,v=b-j,k=j*nx+i;return(A[k]*(1-u)+A[k+1]*u)*(1-v)+(A[k+nx]*(1-u)+A[k+nx+1]*u)*v};
    for(let j=Math.max(1,(p.z-330)/c|0);j<Math.min(nz-1,(p.z+330)/c);j++)for(let i=Math.max(1,(p.x-330)/c|0);i<Math.min(nx-1,(p.x+330)/c);i++){const dx=i*c-p.x,dz=j*c-p.z,u=dx*p.tx+dz*p.tz,v=dx*p.tz-dz*p.tx,e=ease(v);if(!e||u<-70||u>96)continue;const q=(inv(u)-u)*e,k=j*nx+i,x=i*c+p.tx*q,z=j*c+p.tz*q;w.H[k]=get(H0,x,z);w.cd[k]=get(C0,x,z);if(w.cd[k]>.6&&w.H[k]<.3)w.H[k]=.3}
    for(const P of new Set([D.creek,...(w.streams||[])]))for(const q of P||[]){if(!Array.isArray(q)||q.mv)continue;q.mv=1;const dx=q[0]-p.x,dz=q[2]-p.z,u=dx*p.tx+dz*p.tz,v=dx*p.tz-dz*p.tx,m=(fwd(u)-u)*ease(v);q[0]+=p.tx*m;q[2]+=p.tz*m}}
  // close a trench up to 150 m wide: highest ground within reach, then lowest of that, leaving the creeks alone
  level(p,r){const w=this.w,{cell:c,nx,nz}=w.d,R=Math.round(75/c),i0=Math.max(0,(p.x-r)/c-2*R|0),i1=Math.min(nx-1,(p.x+r)/c+2*R|0),j0=Math.max(0,(p.z-r)/c-2*R|0),j1=Math.min(nz-1,(p.z+r)/c+2*R|0),n=i1-i0+1,m=j1-j0+1;let A=new Float32Array(n*m);for(let j=0;j<m;j++)for(let i=0;i<n;i++)A[j*n+i]=w.H[(j+j0)*nx+i+i0];
    const run=(F,f)=>{for(const[N,M,a,b]of[[n,m,1,n],[m,n,n,1]]){const B=new Float32Array(n*m);for(let j=0;j<M;j++)for(let i=0;i<N;i++){let v=F[i*a+j*b];for(let k=Math.max(0,i-R);k<=Math.min(N-1,i+R);k++)v=f(v,F[k*a+j*b]);B[i*a+j*b]=v}F=B}return F},C=run(run(A,Math.max),Math.min);
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=(j+j0)*nx+i+i0,q=Math.hypot((i+i0)*c-p.x,(j+j0)*c-p.z),t=clamp((r-q)/60,0,1)*clamp((w.cd[k]-30)/30,0,1);if(t>0)w.H[k]+=(C[j*n+i]-w.H[k])*t}}
  // the survey shows today's bridge approaches as knobs in the creek flat: shave whatever stands above the slope of the valley
  clean(r){const w=this.w,L=w.line,{cell:c,nx,nz}=w.d,st=3,n=Math.ceil((r.b-r.a)/st),D=new Map(),R=8;for(let v=-R;v<=R;v++){const h=[];for(let i=0;i<=n;i++){const q=L.off(r.a+i*st,v*4);h.push(w.h(q[0],q[2]))}let m=0;h.forEach((y,i)=>{if(y<h[m])m=i});const e=h.slice();for(let i=1;i<=m;i++)e[i]=Math.min(e[i],e[i-1]);for(let i=n-1;i>=m;i--)e[i]=Math.min(e[i],e[i+1]);
      for(let i=0;i<=n;i++){const q=L.off(r.a+i*st,v*4),k=Math.round(q[2]/c)*nx+Math.round(q[0]/c),d=(h[i]-e[i])*clamp((R+1-Math.abs(v))/3,0,1);D.set(k,Math.max(D.get(k)||0,d))}}for(const[k,d]of D)w.H[k]-=d}
  // banks of earth: the ground itself is raised to the track bed, falling away at the slope loose earth takes
  bank(){const w=this.w,L=w.line,{cell:c,nx,nz}=w.d;this.culverts=[];for(const[a,b]of this.fills){const P=[];for(let s=a;s<=b+.01;s+=Math.min(3,(b-a)/2))P.push(L.at(clamp(s,0,L.len-.1)));let x0=1e9,x1=0,z0=1e9,z1=0,best=null;for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);const q=w.s2(w.cd,p.x,p.z),h=p.y-w.h(p.x,p.z);if(h>3&&(!best||q<best[0]))best=[q,p,w.h(p.x,p.z),h]}
      for(let j=Math.max(0,(z0-42)/c|0);j<Math.min(nz,(z1+42)/c);j++)for(let i=Math.max(0,(x0-42)/c|0);i<Math.min(nx,(x1+42)/c);i++){const x=i*c,z=j*c;let y=-99;for(const p of P){const dx=x-p.x,dz=z-p.z,d=Math.abs(dx*p.tz-dz*p.tx),e=Math.max(0,Math.abs(dx*p.tx+dz*p.tz)-1.6);y=Math.max(y,p.y-.8-Math.max(0,d-3.1)/1.8-e/.75)}const k=j*nx+i;if(y>w.H[k])w.H[k]=y}
      if(best&&best[0]<4&&!this.runs.some(r=>r.a<b+40&&r.b>a-40&&r.parts.some(p=>p[0]!=='trestle')))this.culverts.push(best)}}
  bar(g,A,B,w,h,c){const d=B.map((v,i)=>v-A[i]),l=Math.hypot(...d)||1,u=d.map(v=>v/l);let s=Math.abs(u[1])>.98?[1,0,0]:[u[2],0,-u[0]];const m=Math.hypot(...s);s=s.map(v=>v/m*w/2);const t=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]].map(v=>v/(w/2)*h/2),P=(O,a,b)=>O.map((v,i)=>v+s[i]*a+t[i]*b),n=(a,b)=>s.map((v,i)=>v*a/w+t[i]*b/h);
    for(const[a,b,e,f]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])g.face([P(A,a,b),P(A,e,f),P(B,e,f),P(B,a,b)],c,n((a+e)/2,(b+f)/2));return g}
  // a frame lying along the track from a to b, with z = 0 at a
  lay(g,a,b){const L=this.w.line,p=L.at(clamp(a,0,L.len-.2)),q=L.at(clamp(b,0,L.len-.1)),dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;g.at(p.x,p.y,p.z,-Math.atan2(q.y-p.y,l),Math.atan2(dx,dz),0);return Math.hypot(l,q.y-p.y)}
  // six-sided, round or square-ended pier of concrete, a little wider at the foot, with a coping
  pier(s,top,wide,thick,shape){const w=this.w,L=w.line,p=L.at(s),g=this.stone,y0=w.h(p.x,p.z)-2.2,h=p.y+top-y0;if(h<1)return;const c=hex('#a49d8d'),dk=hex('#6f6a5d'),n=shape==='round'?18:0,out=(k,y)=>{const W=wide/2*k+0,T=thick/2*k,B=(p.y+top-y)/26;const P=n?Array.from({length:n},(_,i)=>{const a=i/n*6.2832,r=wide/2+B;return[Math.cos(a)*r*k,Math.sin(a)*r*k]}):shape==='square'?[[-W-B,-T-B],[W+B,-T-B],[W+B,T+B],[-W-B,T+B]]:[[-W-B,0],[-W-B+T*.9,-T-B],[W+B-T*.9,-T-B],[W+B,0],[W+B-T*.9,T+B],[-W-B+T*.9,T+B]];return P.map(q=>[q[0],y-p.y,q[1]])};
    g.at(p.x,p.y,p.z,0,Math.atan2(p.tx,p.tz),0);const ring=(A,B,c0,c1)=>{for(let i=0;i<A.length;i++){const j=(i+1)%A.length,m=[(A[i][0]+A[j][0])/2,0,(A[i][2]+A[j][2])/2];g.face([A[i],A[j],B[j],B[i]],[c0,c0,c1,c1],m)}},yt=p.y+top,wet=y0+3.4;
    const A=out(1,y0),W1=out(1,Math.min(wet,yt-.6)),C=out(1,yt-.45),D=out(1.07,yt-.45),E=out(1.07,yt);ring(A,W1,dk,dk);ring(W1,C,c.map(v=>v*.86),c);ring(C,D,c,c);ring(D,E,c.map(v=>v*1.05),c.map(v=>v*1.05));g.face(E,c.map(v=>v*1.08),[0,1,0]);g.home()}
  // two plate girders under the track, or one on each side of it (half), with stiffeners and cross frames
  girder(a,b,half){const g=this.steel,l=this.lay(g,a+.08,b-.08),k=hex('#33373a'),k2=hex('#454a4d'),x=half?2.42:.99,d=half?2.25:clamp(l/9.5,1.15,2.5),t=half?1.02:-.3,m=t-d/2;
    for(const e of[-1,1]){g.box(.03,d,l,e*x,m,l/2,k);for(const y of[t,t-d])g.box(.42,.05,l,e*x,y,l/2,k2);for(const y of[t-.1,t-d+.1])g.box(.14,.15,l,e*x,y,l/2,k2);const n=Math.round(l/1.45);for(let i=0;i<=n;i++)g.box(.16,d-.12,.045,e*x,m,clamp(i*l/n,.05,l-.05),k2)}
    const n=Math.max(2,Math.round(l/3.6));for(let i=0;i<=n;i++){const z=clamp(i*l/n,.15,l-.15);if(half){g.box(4.8,.62,.24,0,-1.0,z,k);for(const e of[-1,1])for(const f of[1,-1])g.face([[e*2.38,-.7,z],[e*1.95,-.7,z],[e*2.38,.85,z]],k2,[0,0,f])}else{this.bar(g,[-x,t-.15,z],[x,t-d+.15,z],.08,.08,k2);this.bar(g,[x,t-.15,z],[-x,t-d+.15,z],.08,.08,k2)}if(i<n&&!half)this.bar(g,[i%2?-x:x,t-d+.1,z],[i%2?x:-x,t-d+.1,(i+1)*l/n],.09,.09,k2)}
    if(half)for(const e of[-.82,.82])g.box(.28,.5,l,e,-.56,l/2,k);g.home()}
  // a second track of the same line beside this one: how far to the right it lies here (0: none). The truss then stands round both
  pair(s){const T=this.w.steam?.find(q=>q.second&&q.el)?.L;if(!T)return 0;const p=this.w.line.at(s);let m=64,o=0;for(let i=0;i<T.n;i++){const x=T.x[i]-p.x,z=T.z[i]-p.z,d=x*x+z*z;if(d<m){m=d;o=x*p.tz-z*p.tx}}return Math.abs(o)>2&&Math.abs(o)<5?o:0}
  // steel truss standing above the track: Warren pattern with uprights, slanting ends, bracing overhead
  through(a,b,n){const g=this.steel,o2=this.pair((a+b)/2),l=this.lay(g,a+.12,b-.12),k=hex('#2f3437'),k2=hex('#3d4346'),k3=hex('#4c5357'),X=2.68+Math.abs(o2)/2,yb=(o2&&(g.m=BABYLON.Matrix.Translation(o2/2,0,0).multiply(g.m)),-1.05),H=clamp(l*.2,7.5,9.2),yt=yb+H,p=l/n,B=(A,C,w,h,c=k)=>this.bar(g,A,C,w,h,c);
    const lace=(A,C,w,side)=>{const d=C.map((v,i)=>v-A[i]),L1=Math.hypot(...d),u=d.map(v=>v/L1),q=side.map(v=>v*w/2);for(const e of[-1,1])B(A.map((v,i)=>v+q[i]*e),C.map((v,i)=>v+q[i]*e),.26,.07,k2);const m=Math.round(L1/.62);for(let i=0;i<m;i++){const s=i%2?1:-1,P=(t,e)=>A.map((v,j)=>v+u[j]*L1*t+q[j]*e);for(const o of[-.12,.12]){const R=P(i/m,s),S=P((i+1)/m,-s);R[0]+=o;S[0]+=o;B(R,S,.012,.055,k3)}}};
    for(const e of[-1,1]){const x=e*X,T=i=>[x,yt,i*p],O=i=>[x,yb,i*p];B(O(0),O(n),.36,.44);B(T(1),T(n-1),.42,.46);B(O(0),T(1),.42,.44);B(O(n),T(n-1),.42,.44);
      for(let i=1;i<n-1;i++)i%2?B(T(i),O(i+1),.34,.32,k2):B(O(i),T(i+1),.34,.32,k2);
      for(let i=1;i<n;i++){const u=[0,0,1];lace([x,yb+.2,i*p],[x,yt-.2,i*p],.36,u);const up=i%2;for(const[y,s]of[[yb+.1,up?.75:1.15],[yt-.1,up?1.15:.75]])for(const o of[-.2,.2])g.box(.025,.95*s+.1,1.15*s,x+o,y+(y>0?-.28:.28)*s,i*p,k3)}
      for(const z of[.35,l-.35])g.box(.5,1,.9,x,yb+.3,z,k3).box(.75,.3,.8,x,yb-.42,z,k)}
    for(let i=0;i<=n;i++){const z=clamp(i*p,.2,l-.2);g.box(2*X,.82,.3,0,yb+.02,z,k).box(2*X,.05,.44,0,yb+.43,z,k2)}for(const e of o2?[-.82-o2/2,.82-o2/2,-.82+o2/2,.82+o2/2]:[-.82,.82])g.box(.3,.56,l,e,-.56,l/2,k);
    for(let i=1;i<n;i++){const z=i*p,y=yt+.02;g.box(2*X,.2,.26,0,y,z,k2);if(i>1&&i<n-1){B([-X,yt-1.05,z],[X,yt-1.05,z],.12,.14,k2);for(let j=0;j<4;j++){const x0=-X+j*X/2,x1=x0+X/2;B([x0,j%2?yt-.1:yt-1,z],[x1,j%2?yt-1:yt-.1,z],.05,.07,k3)}for(const e of[-1,1])B([e*X,yt-1.95,z],[e*(X-.85),yt-1.05,z],.1,.1,k2)}if(i<n-1){B([-X,y,z],[X,y,z+p],.1,.12,k3);B([X,y,z],[-X,y,z+p],.1,.12,k3)}}
    // the braced frame a train enters by, lying in the slant of the end posts
    for(const s of[0,1]){const P=(x,t)=>[x,yb+t*H,s?l-t*p:t*p];for(const t of[.985,.84])B(P(-X,t),P(X,t),.14,.22,k2);for(let j=0;j<8;j++){const x0=-X+j*X/4,x1=x0+X/4;B(P(x0,j%2?.84:.985),P(x1,j%2?.985:.84),.05,.07,k3)}for(const e of[-1,1])B(P(e*X,.68),P(e*(X-1),.84),.12,.14,k2)}
    for(let i=0;i<n;i++)B([i%2?-X:X,yb-.3,i*p],[i%2?X:-X,yb-.3,(i+1)*p],.12,.12,k3);g.home()}
  // truss below the track
  under(a,b,kind,n,room){const wood=kind==='howe',g=wood?this.timber:this.steel,l=this.lay(g,a+.12,b-.12),k=wood?hex('#5d4634'):hex('#33383b'),k2=wood?hex('#6f5642'):hex('#464c50'),X=1.42,H=Math.min(l*(kind==='pratt'?.19:.15),room*.66,8.5),yt=-1.25,yb=yt-H,p=l/n,B=(A,C,w,h,c=k)=>this.bar(g,A,C,w,h,c),cut=kind==='howe'?0:1;
    for(const e of[-1,1]){const x=e*X,T=i=>[x,yt,i*p],O=i=>[x,yb,i*p];B(T(0),T(n),.36,.42);B(O(cut),O(n-cut),.32,.36);if(cut){B(T(0),O(1),.3,.32,k2);B(T(n),O(n-1),.3,.32,k2)}
      for(let i=cut;i<=n-cut;i++)B(T(i),O(i),wood?.09:.2,wood?.09:.22,wood?hex('#3b3e40'):k2);
      for(let i=cut;i<n-cut;i++){if(kind==='warren')i%2?B(O(i),T(i+1),.24,.26,k2):B(T(i),O(i+1),.24,.26,k2);else if(kind==='pratt')i<n/2-.5?B(T(i),O(i+1),.1,.2,k2):B(O(i),T(i+1),.1,.2,k2);else{i<n/2-.5?B(O(i),T(i+1),.28,.28,k2):B(T(i),O(i+1),.28,.28,k2);if(Math.abs(i-(n-1)/2)<1.1)B(O(i),T(i+1),.22,.22,k2)}}}
    for(let i=0;i<=n;i++){const z=clamp(i*p,.15,l-.15);g.box(2*X+.5,.34,.28,0,yt+.36,z,k);if(i<cut||i>n-cut)continue;g.box(2*X,.16,.16,0,yb,z,k2);B([-X,yt,z],[X,yb,z],.08,.12,k2);B([X,yt,z],[-X,yb,z],.08,.12,k2);if(i<n-cut)B([i%2?-X:X,yb,z],[i%2?X:-X,yb,(i+1)*p],.1,.1,k2)}
    for(const e of[-.82,.82])g.box(.32,.52,l,e,-.55,l/2,k);g.home();return H}
  trestle(a,b,A,B){const g=this.timber,L=this.w.line,w=hex('#6a4f39'),w2=hex('#543f2e');for(const x of[-.95,.95]){for(const q of[-.22,.22])sweep(g,L,a,b,4,[[x+q,-.3],[x+q,-1.15]],w);sweep(g,L,a,b,4,[[x-.22,-1.15],[x+.22,-1.151]],w2)}
    const n=Math.max(1,Math.round((b-a)/4.72));for(let i=A?1:0;i<=(B?n-1:n);i++){const s=a+(b-a)*i/n,p=L.at(s),y0=this.w.h(p.x,p.z)-1.5,h=p.y-1.45-y0,ry=Math.atan2(p.tx,p.tz);if(h<.5)continue;g.at(p.x,p.y,p.z,0,ry,0).box(4.2,.34,.34,0,-1.32,0,w);
      for(const x of[-1.7,-.6,.6,1.7])this.bar(g,[x,-1.45,0],[x+x*h*.07,-1.45-h,0],.32,.32,w2);
      const m=Math.max(1,Math.round((h-1.2)/4.2)),st=(h-1.4)/m;if(h>2.6)for(let j=0;j<m;j++){const y=-1.6-j*st,W=q=>1.86+(-1.45-q)*.119,y1=y-st+.15;if(j)g.box(2*W(y)+.3,.26,.12,0,y,.23,w).box(2*W(y)+.3,.26,.12,0,y,-.23,w);this.bar(g,[-W(y),y-.1,.22],[W(y1),y1,.22],.09,.24,w);this.bar(g,[W(y),y-.1,-.22],[-W(y1),y1,-.22],.09,.24,w)}g.home()}}
  // plank footpath with a railing; k is the side, -1 left of the direction of travel
  walk(a,b,k,off){const g=this.timber,L=this.w.line,pl=hex('#8d7a60'),r=hex('#6d5c48'),x0=off,x1=off+1.35;sweep(g,L,a,b,4,[[k*x0,-.3],[k*x0,-.24],[k*x1,-.24],[k*x1,-.36]],pl);sweep(g,L,a,b,4,[[k*x0,-.36],[k*x1,-.361]],r);for(const y of[.8,.3])for(const q of[-.035,.035])sweep(g,L,a,b,4,[[k*x1+q,y-.05],[k*x1+q,y+.05]],r);for(const y of[.8,.3])sweep(g,L,a,b,4,[[k*x1-.035,y+.05],[k*x1+.035,y+.051]],r);
    const n=Math.round((b-a)/2.4);for(let i=0;i<=n;i++){const p=L.at(a+(b-a)*i/n);g.at(p.x,p.y,p.z,0,Math.atan2(p.tx,p.tz),0).box(.08,1.2,.08,k*x1,.24,0,r);this.bar(g,[k*(x0-.5),-1.05,0],[k*(x1-.05),-.36,0],.1,.12,r);g.box(x1-x0+.5,.14,.12,k*((x0+x1)/2-.2),-.42,0,r).home()}}
  build(){const w=this.w,L=w.line;this.steel=new Geo();this.timber=new Geo();this.stone=new Geo();const cc=hex('#9c9585');
    for(const r of this.runs){let s=r.a;const E=[];for(const p of r.parts){if(p[0]==='trestle'){const l=RAILS.len(p);E.push({k:'trestle',a:s,b:s+l});s+=l}else if(p[0]==='under'){E.push({k:'under',a:s,b:s+p[2]*.3048,p});s+=p[2]*.3048}else for(const f of p[1]){E.push({k:p[0],a:s,b:s+f*.3048,p});s+=f*.3048}}
      if(r.b<4||r.a>L.len-4)continue;for(const e of E){const j=E.indexOf(e),p=L.at((e.a+e.b)/2),room=p.y-w.h(p.x,p.z);if(e.k==='trestle')this.trestle(e.a,e.b,j>0,j<E.length-1);else if(e.k==='under')e.H=this.under(e.a,e.b,e.p[1],e.p[3],room);else if(e.k==='through')this.through(e.a,e.b,e.p[2]);else this.girder(e.a,e.b,e.k==='half')}
      // what stands under each joint
      const drop=e=>!e||e.k==='trestle'?-1.15:e.k==='through'?-1.62:e.k==='half'?-1.32:e.k==='under'?-1.5:-.36-clamp((e.b-e.a)/9.5,1.15,2.5),wide=e=>!e||e.k==='trestle'?0:e.k==='through'?7.4+2*Math.abs(this.pair((r.a+r.b)/2)):e.k==='half'?6.6:e.k==='under'?4.6:3.9;
      for(let i=1;i<E.length;i++){const A=E[i-1],B=E[i];if(A.k==='trestle'&&B.k==='trestle')continue;const u=A.k==='under'&&B.k!=='under'||B.k==='under'&&A.k!=='under'?0:0,T=Math.min(drop(A),drop(B))-u,sh=(A.p?.[2]&&typeof A.p[2]==='string'?A.p[2]:B.p?.[2]&&typeof B.p[2]==='string'?B.p[2]:'square'),W=Math.max(wide(A),wide(B)),t=sh==='round'?W*.62:Math.max(1.5,W*.27);this.pier(A.b,T,sh==='round'?W*.72:W,t,/hex|tall/.test(sh)||A.k==='through'?'hex':sh==='round'?'round':'square');
        for(const[e,z]of[[A,-.32],[B,.32]])if(e.k!=='trestle'){const d=drop(e);if(d>T+.3){const p=L.at(e.k?A.b:0);this.stone.at(p.x,p.y,p.z,0,Math.atan2(p.tx,p.tz),0).box(wide(e)*.8,d-T,.55,0,(d+T)/2,z,cc).home()}}}
      const F=E[0],Z=E[E.length-1];for(const[s,e,k]of[[r.a,F,-1],[r.b,Z,1]]){const p=L.at(clamp(s+k*.45,0,L.len-.1)),W=Math.max(4.6,wide(e)+.4),d=drop(e);this.stone.at(p.x,p.y,p.z,0,Math.atan2(p.tx,p.tz),0).box(W,5+d,1.3,0,d-(5+d)/2,-k*.3,cc).box(W,-d-.3+.12,.5,0,(d-.3)/2,k*.2,cc);for(const q of[-1,1])this.stone.box(.45,3.6,3.4,q*(W/2-.1),-2.25,k*1.6,cc);this.stone.home()}
      if(r.o.walk){const o2=this.pair((r.a+r.b)/2),off=E.some(e=>e.k==='through')?3.05:2.1;for(const k of r.o.walk===2?[-1,1]:[r.o.walk])this.walk(r.a-3,r.b+3,k,off+Math.max(0,k*o2))}}
    // stone arches where a creek goes under a bank
    for(const[,p,y,h]of this.culverts){const run=3.1+h*1.8;for(const e of[-1,1]){const g=this.stone;g.at(p.x+p.tz*e*(run-1.2),y-.6,p.z-p.tx*e*(run-1.2),0,Math.atan2(p.tz*e,-p.tx*e),0);const c=hex('#8d8574');for(const x of[-1.75,1.75])g.box(1,3.4,1.2,x,.8,0,c);g.box(4.5,.8,1.2,0,2.8,0,c);for(let i=0;i<7;i++){const a=(i+.5)/7*Math.PI;g.box(.62,.42,1.26,Math.cos(a)*1.35,1.35+Math.sin(a)*1.1,0,c.map(v=>v*(i%2?.92:1.06)))}g.box(2.6,2.4,.1,0,.9,-.5,[.03,.03,.03]);g.home()}}
    for(const[g,m]of[[this.steel,w.mat('steel',{specularColor:new BABYLON.Color3(.12,.12,.12),specularPower:40})],[this.timber,w.post],[this.stone,(()=>{const m=w.mat('railconc');new Surface(m,{a:w.tiles.earth,d:w.tiles.dapple,size:2.6,bump:.5,shade:.8,up:true});return m})()]])if(g.p.length){const q=g.mesh('bridges',w.sc,m);q.freezeWorldMatrix();q.receiveShadows=true}}
}
World.prototype.bridges=function(){this.rails.build()};
