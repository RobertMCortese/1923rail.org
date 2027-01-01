// The rider's own figure: how it looks (Customize avatar), and the walk along streets and paths from one train to the next.
// Loads after folk.js, riders.js, hotels.js and plan.js. What it needs of main.js: st.ahead (make the next landscape early) and st.you.show in the drawing loop.
'use strict';
const LOOK=(()=>{
  const skin=['#f0c8a4','#dcae88','#c68f66','#a06d48','#7a4e32','#54351f'],hair=['#1d1713','#3d281b','#6d4526','#a06a35','#c9a25a','#9a4524','#a9a49b'],hat=['#6b6456','#2b2c30','#d8c184','#7a4a34','#4f5f4a','#8a4a52','#e6ddc8','#38485e'];
  // each row of the screen: the name of the setting, its label, and its choices
  const rows=[['size','Size',[['grown','Grown-up'],['child','Child']]],['wear','Clothes',[['coat','Coat and trousers'],['skirt','Blouse and skirt']]],
    ['top','Coat or blouse',['#5a5148','#3f4650','#2f4a3c','#6e2f33','#8a7a5e','#e6e0d0','#c8d3d6','#dbc5cf','#c9973f'],1],['low','Trousers or skirt',['#4b4a3e','#2e3645','#5e3f33','#7b7f84','#a59a86','#6a4f4a','#3f4a42','#8c7f9a'],1],
    ['skin','Skin',skin,1],['cut','Hair',[['short','Short'],['bob','Bob'],['bun','Bun'],['long','Long'],['braids','Braids'],['none','None']]],['hair','Hair color',hair,1],
    ['hat','Hat',[['cap','Cap'],['boater','Boater'],['fedora','Fedora'],['wide','Straw hat'],['cloche','Cloche'],['flowers','Flowers'],['none','None']]],['felt','Hat color',hat,1],
    ['face','Face',[['plain','Plain'],['specs','Glasses'],['tache','Mustache'],['beard','Beard']]],['hold','Carry',[['case','Suitcase'],['basket','Basket'],['none','Nothing']]]];
  const std={size:'grown',wear:'coat',top:'#3f4650',low:'#4b4a3e',skin:'#dcae88',cut:'short',hair:'#3d281b',hat:'cap',felt:'#6b6456',face:'plain',hold:'case'};
  const vals=r=>r[3]?r[2]:r[2].map(q=>q[0]),clean=o=>{const x={...std};for(const r of rows)if(o&&vals(r).includes(o[r[0]]))x[r[0]]=o[r[0]];return x};
  const any=(R=Math.random)=>{const x={};for(const r of rows){const v=vals(r);x[r[0]]=v[R()*v.length|0]}if(x.size==='child'&&/tache|beard/.test(x.face))x.face='plain';return x};
  // The head is one mesh with its colors painted in. The crowd tints a head with the skin tone of its owner, so everything but skin is divided by that tone first.
  const SK=hex('#d3a07c'),tone=o=>hex(o.skin).map((v,i)=>v/SK[i]);
  const head=o=>{const g=new Skinless(),T=tone(o),c=v=>(typeof v==='string'?hex(v):v).map((q,i)=>q/T[i]),h=c(o.hair),bald=o.cut==='none',dk=c([.08,.06,.05]);
    g.stack([[-.02,.05,.05],[.05,.048,.05],[.07,.052,.062,.01],[.1,.066,.08,.012],[.15,.077,.092,.006],[.2,.079,.096],[.25,.066,.082],[.285,.03,.04],[.292,.004,.004]],(i,s)=>!bald&&i>3&&(s<.05||i>6)?h:SK,18);
    g.blob(.014,1.3,0,.158,.104,SK,SK);for(const e of[-1,1]){g.blob(.0105,1,e*.03,.178,.09,dk,dk);g.box(.034,.007,.01,e*.031,.199,.091,h);g.blob(.017,1.5,e*.079,.158,-.002,SK,SK)}g.box(.044,.009,.01,0,.112,.089,c('#9c5a4c'));
    const lid=(lo,n)=>g.stack([[lo,.09,lo<.1?.07:.1,lo<.1?-.04:-.014],[.17,.094,.1,-.014],[.25,.091,.103,-.012],[.3,.055,.065,-.01],[.31,.003,.003]],(i,s)=>s>.5&&i<2?SK:h,18);
    if(o.cut==='bob')lid(.075);if(o.cut==='bun'||o.cut==='braids')lid(.15);if(o.cut==='bun')g.blob(.052,.9,0,o.hat==='none'?.3:.15,o.hat==='none'?-.06:-.125,h,h);
    if(o.cut==='long')g.stack([[-.09,.085,.04,-.075],[.02,.092,.06,-.05],[.12,.095,.085,-.03],[.22,.09,.1,-.012],[.29,.05,.06],[.3,.003,.003]],(i,s)=>s>.45&&i>0&&i<4?SK:h,18);
    if(o.cut==='braids')for(const e of[-1,1]){for(let i=0;i<6;i++)g.blob(.021-i*.0012,1,e*(.086+i*.002),.12-i*.034,-.02+i*.008,h,h);g.blob(.022,.7,e*.097,-.085,.028,c('#c7667a'),c('#e08a9a'))}
    if(o.face==='tache')g.box(.07,.02,.018,0,.13,.094,h);
    if(o.face==='beard'){g.box(.07,.018,.018,0,.13,.094,h);g.stack([[.015,.02,.02,.055],[.04,.045,.042,.036],[.075,.062,.07,.018],[.105,.072,.0865,.01],[.135,.079,.088,.002],[.17,.081,.03,-.002]],h,18)}
    if(o.face==='specs'){const w=c('#4a4238');for(const e of[-1,1]){const P=[];for(let i=0;i<=12;i++)P.push([e*.031+Math.cos(i/12*6.2832)*.0205,.178+Math.sin(i/12*6.2832)*.0205,.106,.0026]);g.tube(P,P.map(()=>w),5);g.box(.003,.004,.1,e*.068,.18,.052,w).box(.018,.004,.004,e*.06,.18,.102,w)}g.box(.022,.004,.004,0,.182,.108,w)}
    const f=c(o.felt),d=f.map(v=>v*.55),brim=(y,r,H,rr,band)=>{g.stack([[y,r,r*1.05],[y+.012,r*.97,r*1.02],[y+.012,rr+.005,rr*1.12]],f,20);g.stack([[y,rr,rr*1.13],[y+.035,rr,rr*1.12],[y+.036,rr*.985,rr*1.1],[y+H,rr*.94,rr*1.02],[y+H+.012,rr*.8,rr*.88],[y+H+.016,.003,.003]],i=>i<2?band:f,20)};
    if(o.hat==='cap'){g.stack([[.2,.097,.116],[.235,.112,.134],[.27,.104,.124],[.29,.055,.075],[.316,.003,.003]],f,18);g.box(.13,.012,.07,0,.212,.128,f.map(v=>v*.8))}
    if(o.hat==='boater')brim(.215,.147,.1,.097,c('#26324a'));if(o.hat==='fedora')brim(.21,.152,.115,.097,d);if(o.hat==='wide')brim(.205,.215,.105,.098,d);
    if(o.hat==='cloche'){g.stack([[.155,.118,.128,-.004],[.17,.104,.12,-.004],[.2,.1,.118,-.004],[.27,.094,.108,-.004],[.31,.06,.072,-.004],[.325,.003,.003]],(i,s)=>i===2?d:f,20);g.blob(.026,.9,.095,.21,.03,c('#c7667a'),c('#e08a9a'))}
    if(o.hat==='flowers'){g.stack([[.22,.12,.135],[.24,.2,.21],[.252,.185,.195],[.252,.102,.117],[.32,.09,.105],[.332,.003,.003]],f,20);for(let i=0;i<9;i++){const a=i*.7-1.2;g.blob(.024,.9,Math.sin(a)*.115,.275,Math.cos(a)*.125,c(i%3?'#b8586a':'#6f8a52'),c(i%3?'#d98a94':'#8aa565'))}}
    return g};
  return{rows,std,clean,any,tone,head}})();

// A way on foot from A to B in landscape w: along the sidewalks and road edges where there are any, across rails only where it must,
// round houses, trees and water. Returns points [x, z, height of a road bridge or null], one about every metre, or null.
function footway(w,A,B,st){
  const pad=110,far=Math.hypot(A[0]-B[0],A[1]-B[1]),c=far>700?3:2,x0=clamp(Math.min(A[0],B[0])-pad,14,w.X1-14),x1=clamp(Math.max(A[0],B[0])+pad,14,w.X1-14),z0=clamp(Math.min(A[1],B[1])-pad,14,w.Z1-14),z1=clamp(Math.max(A[1],B[1])+pad,14,w.Z1-14),nx=Math.floor((x1-x0)/c)+1,nz=Math.floor((z1-z0)/c)+1,n=nx*nz;if(nx<2||nz<2||n>6e5)return null;
  const rd=new Float32Array(n).fill(99),deck=new Map(),T=w.town_;
  for(const r of T.roads||[]){const W=r.W/2,R=W+3.5,k=Math.ceil(R/c);for(let i=0;i+1<r.P.length;i++){const a=r.P[i],b=r.P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(l/c));if(Math.max(a[0],b[0])<x0-R||Math.min(a[0],b[0])>x1+R||Math.max(a[1],b[1])<z0-R||Math.min(a[1],b[1])>z1+R)continue;
      for(let u=0;u<=m;u++){const t=u/m,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,I=Math.round((x-x0)/c),J=Math.round((z-z0)/c);for(let j=Math.max(0,J-k);j<=Math.min(nz-1,J+k);j++)for(let i2=Math.max(0,I-k);i2<=Math.min(nx-1,I+k);i2++){const q=Math.hypot(x0+i2*c-x,z0+j*c-z)-W,o=j*nx+i2;if(q>3.5)continue;const v=r.k==='path'?Math.max(.6,q):q;if(v<rd[o])rd[o]=v;if((r.br[i]||r.br[i+1])&&q<.4)deck.set(o,r.y[i]+(r.y[i+1]-r.y[i])*t)}}}}
  const cost=new Float32Array(n),at=k=>[x0+(k%nx)*c,z0+(k/nx|0)*c],depots=w.part.electric?[]:w.depots.filter(q=>!w.part.small.includes(q.name)).map(q=>({p:w.line.at(q.s),k:q.side}));
  const price=k=>{if(cost[k])return cost[k];const[x,z]=at(k),v=rd[k];let m=v>.3&&v<3?1:v<=.3?1.8:2.6;const td=w.s2(w.td,x,z);let on=0;
    if(!deck.has(k)&&(w.s2(w.cd,x,z)<8.2||w.d.sea!=null&&w.h(x,z)<w.d.sea+.6||w.part.sea!=null&&w.h(x,z)<.6))m+=70;
    if(T.free&&!T.free(x,z,0,[.55,.55]))m+=90;if(!w.part.loop&&v>.5&&w.houses.some(u=>Math.abs(u[0]-x)<5.5&&Math.abs(u[1]-z)<5.5))m+=60;
    for(const{p,k}of depots){const dx=x-p.x,dz=z-p.z,al=Math.abs(dx*p.tx+dz*p.tz),la=(dx*p.tz-dz*p.tx)*k;if(al<14.5&&la>5.6&&la<12.6)m+=90;else if(al<34&&la>0&&la<5.6){on=1;if(la>3.3)m+=5;else if(la<2.6)m+=6}}if(td<2.9)m+=5;if(td<6){for(const q of st?.train?.cars||[]){const[X,Z]=st.riders.local(q,x,z);if(Math.abs(X)<1.7&&Math.abs(Z)<9.8){m+=600;break}}if(td>=2.9&&td<4&&v>.3&&!on)m+=1.2}
    if(v>0)for(const t of w.flora.near.get((x/50|0)*1000+(z/50|0))||[])if(Math.abs(t[0]-x)<1.3&&Math.abs(t[2]-z)<1.3){m+=14;break}
    const g=deck.has(k)?0:Math.hypot(w.h(x+1.5,z)-w.h(x-1.5,z),w.h(x,z+1.5)-w.h(x,z-1.5))/3;if(g>.22)m+=(g-.22)*16;return cost[k]=m};
  const cell=p=>clamp(Math.round((p[1]-z0)/c),0,nz-1)*nx+clamp(Math.round((p[0]-x0)/c),0,nx-1),s=cell(A),e=cell(B),G=new Float32Array(n).fill(1e9),from=new Int32Array(n).fill(-1),shut=new Uint8Array(n),H=[],ex=e%nx,ez=e/nx|0,est=k=>Math.hypot(k%nx-ex,(k/nx|0)-ez);
  const push=(f,k)=>{let i=H.length;H.push([f,k]);while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;for(let i=0;;){let a=2*i+1;if(a>=H.length)break;if(a+1<H.length&&H[a+1][0]<H[a][0])a++;if(H[i][0]<=H[a][0])break;[H[a],H[i]]=[H[i],H[a]];i=a}}return r[1]};
  G[s]=0;push(est(s),s);let ok=0;while(H.length){const k=pop();if(shut[k])continue;shut[k]=1;if(k===e){ok=1;break}const i=k%nx,j=k/nx|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b||i+a<0||j+b<0||i+a>=nx||j+b>=nz)continue;const q=k+a+b*nx;if(shut[q])continue;const g=G[k]+(a&&b?1.4142:1)*(price(k)+price(q))/2;if(g<G[q]-1e-6){G[q]=g;from[q]=k;push(g+est(q),q)}}}
  if(!ok)return null;let P=[];for(let k=e;k>=0;k=from[k])P.push(k);P.reverse();const hard=P.filter(k=>price(k)>55).length;const dk=P.map(k=>deck.get(k)??null);P=P.map(at);P[0]=[A[0],A[1]];P[P.length-1]=[B[0],B[1]];
  // the steps of the grid are rubbed smooth, but never through a wall
  for(let r=0;r<5;r++){const Q=P.map((p,i)=>i&&i<P.length-1?[(P[i-1][0]+p[0]*2+P[i+1][0])/4,(P[i-1][1]+p[1]*2+P[i+1][1])/4]:p);P=Q.map((q,i)=>!i||i===P.length-1||price(cell(q))<=Math.max(12,price(cell(P[i])))?q:P[i])}
  const O=[];P.forEach((p,i)=>{const b=P[i+1];if(!b)return O.push([p[0],p[1],dk[i]]);const m=Math.max(1,Math.round(Math.hypot(b[0]-p[0],b[1]-p[1])));for(let u=0;u<m;u++)O.push([p[0]+(b[0]-p[0])*u/m,p[1]+(b[1]-p[1])*u/m,dk[i]])});O.hard=hard;return O}

// One walk, shown as a few short pieces with the camera beside the walker. It takes the place of the camera (st.cut) like the night at the hotel does.
class Stroll{
  constructor(st,P,o={}){this.st=st;this.o=o;this.P=P;let l=0;this.S=P.map((p,i)=>i?l+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0);this.len=l;this.V=o.v||1.55;this.w=st.world;const p=this.p=st.you.person();p.act='stand';this.dark=0;this.gone=new Promise(r=>{this.done=r});
    const a=o.from||0,b=Math.max(a+1,o.to??l),L=b-a,N=13;this.a=a;this.b=b;this.shots=[];if(L<=N*3.4||o.whole){const n=Math.max(1,Math.round(L/N));for(let i=0;i<n;i++)this.shots.push([a+L*i/n,a+L*(i+1)/n])}else{const m=L>140?2:1;this.shots.push([a,a+N]);for(let i=1;i<=m;i++){const u=a+L*i/(m+1);this.shots.push([u-N/2,u+N/2])}this.shots.push([b-N,b])}
    this.cut_(0,true)}
  whole(){if(this.fin)return;const L=this.b-this.u,n=Math.max(1,Math.round(L/16));this.shots=[];this.i=-1;for(let i=0;i<n;i++)this.shots.push([this.u+L*i/n,this.u+L*(i+1)/n]);this.all=1;this.cut_(0)}
  pos(u){const S=this.S,P=this.P;let a=0,b=S.length-1;while(b-a>1){const m=a+b>>1;S[m]<=u?a=m:b=m}const p=P[a],q=P[b]||p,t=clamp((u-S[a])/((S[b]-S[a])||1),0,1);return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]!=null&&q[2]!=null?p[2]+(q[2]-p[2])*t:null]}
  dir(u){const a=this.pos(Math.max(0,u-1.2)),b=this.pos(Math.min(this.len,u+1.2));return Math.atan2(b[0]-a[0],b[1]-a[1])}
  // the ground under the feet: the platform, the sidewalk, or the planks of a road bridge
  y(x,z,d){const w=this.w;let h=w.top(x,z);if(d!=null&&d>h)h=d+.02;const M=w.part.main;
    // the paving of a business street lies half a metre over the ground grid
    if(M&&w.onMain?.(x,z,0)){const s=w.life.folk.near(x,z)[0],q=w.line.at(s).y-.09;if(s>=M.a&&s<=M.b&&!w.inBridge(s,3)&&q-h>0&&q-h<1.4)h=q}if(!w.part.electric)for(const q of w.depots){if(w.part.small.includes(q.name))continue;const o=q.p??=w.line.at(q.s);if(Math.hypot(o.x-x,o.z-z)>60)continue;const g=w.line.at(clamp(q.s+(x-o.x)*o.tx+(z-o.z)*o.tz,0,w.line.len)),la=((x-g.x)*g.tz-(z-g.z)*g.tx)*q.side;if(la>1.9&&la<5.6&&Math.hypot(o.x-x,o.z-z)<36)h=Math.max(h,g.y+.12)}return h}
  cut_(i,first){this.i=i;const[a,b]=this.shots[i],w=this.w;this.u=a;this.hd=this.dir(a);const q=this.pos(a);if(first||Math.hypot(q[0]-this.p.x,q[1]-this.p.z)>1.5){this.p.y=this.y(...q);this.p.ry=this.hd}
    // where to look from: the first side that no wall, tree or hill hides, seen from in front, then from behind, by turns
    const C=[[.62,-.62,2.5,-2.5,1.5,-1.5,3.1,0],[2.6,-2.6,.7,-.7,3.1,1.5,-1.5,0],[-.75,.75,-2.4,2.4,3.1,-1.5,1.5,0]][this.o.back?1:i%3];let best=1e9;const depots=w.part.electric?[]:w.depots.filter(q=>!w.part.small.includes(q.name)).map(q=>({p:w.line.at(q.s),k:q.side}));C.forEach((az,j)=>{for(const[d,h]of[[4.3,1.7],[3.2,2.1],[4.6,3.6]]){let n=j*.32+(h>3?1.1:d<4?.45:0);for(const u of[a,(a+b)/2,b]){const p=this.pos(u),c=this.eye(p,this.y(...p),this.dir(u),az,d,h),t={x:p[0],y:w.h(p[0],p[1])+1.3,z:p[1]};n+=3*World.street.walled(w,c,t)+1.6*w.flora.blocked(c,V(t.x,t.y,t.z));if(w.town_.free&&!w.town_.free(c.x,c.z,0,[.4,.4]))n+=5;for(const k of this.st.train?.cars||[])for(const f of[0,.2,.4,.6,.8]){const[X,Z]=this.st.riders.local(k,c.x+(t.x-c.x)*f,c.z+(t.z-c.z)*f);if(Math.abs(X)<1.9&&Math.abs(Z)<9.6){n+=6;break}}
          // nor in the depot, under its eaves or behind the baggage carts
          for(const q of depots)for(const f of[0,.25,.5,.75]){const X=c.x+(t.x-c.x)*f-q.p.x,Z=c.z+(t.z-c.z)*f-q.p.z,al=Math.abs(X*q.p.tx+Z*q.p.tz),la=(X*q.p.tz-Z*q.p.tx)*q.k;if(al<15.5&&la>3.9&&la<14.2){n+=la>5.4?9:4;break}if(!f&&al<34&&la>3.4&&la<5.6)n+=1.5;if(!f&&al<60&&Math.abs(la)<2.2)n+=5}}if(n<best){best=n;this.az=az;this.d=d;this.h=h}}});this.y0=this.st.yaw;this.p0=this.st.pitch}
  eye(p,y,hd,az,d,h){const a=hd+az,x=p[0]+Math.sin(a)*d,z=p[1]+Math.cos(a)*d;return V(x,Math.max(y+h,this.w.h(x,z)+.9),z)}
  skip(){this.finish()}
  finish(){if(this.fin)return;this.fin=1;this.u=this.shots[this.shots.length-1][1];this.tell(this.u);this.done()}
  tell(u){this.o.clock?.(clamp(u/this.len,0,1))}
  veil(on){const e=document.getElementById('fade');if(on){e.hidden=false;e.classList.add('on')}else{e.classList.remove('on')}}
  step(dt){const st=this.st,F=this.w.life.folk,p=this.p;dt=Math.min(dt,.25);
    if(!this.fin){const[,b]=this.shots[this.i],n=this.shots[this.i+1],jump=n&&n[0]>b+.5;this.u=Math.min(b,this.u+this.V*dt);
      if(jump&&b-this.u<this.V*.34&&!this.dark){this.dark=1;this.veil(1)}
      if(this.u>=b){if(n){this.cut_(this.i+1);if(this.dark){this.dark=0;this.veil(0)}}else{if((this.hold=(this.hold||0)+dt)>(this.o.hold??.5))this.finish()}}
      if((this.k=(this.k||0)+1)%12===0)this.tell(this.u)}
    const q=this.pos(this.u),go=!this.fin&&!this.hold,y=this.y(...q),hd=this.dir(this.u);p.x=q[0];p.z=q[1];p.y+=(y-p.y)*Math.min(1,dt*11);p.v=go?1.35:0;if(go)p.ph+=this.V*dt*4.55/p.sc;p.ry+=clamp(ang(hd-p.ry),-dt*4,dt*4);p.look=Math.sin(SURF.t*.6)*.28;
    this.hd+=ang(hd-this.hd)*Math.min(1,dt*1.6);st.foot.x=p.x;st.foot.z=p.z;if(F)You.draw(F,p,SURF.t);
    const c=this.eye(q,p.y,this.hd,this.az+(st.yaw-this.y0),this.d,this.h+clamp((this.p0-st.pitch)*3,-1,3)),ty=p.y+1.3*p.sc,dx=p.x-c.x,dz=p.z-c.z;return{p:[c.x,c.y,c.z],yaw:Math.atan2(dx,dz),pit:Math.atan2(ty-c.y,Math.hypot(dx,dz)),end:this.fin&&document.hidden&&(document.body.classList.remove('cut'),1)}}
}

class You{
  constructor(st){this.st=st;let o=null;try{o=JSON.parse(localStorage.getItem('ride-avatar'))}catch(e){}this.look=LOOK.clean(o);this.panel()}
  // put the head into the crowd of a landscape, once for each look
  into(F,sc,hide){const k=JSON.stringify(this.look);if(F.youIs===k&&F.K.headYou)return;F.K.headYou?.m.dispose();F.youIs=k;F.K.headYou=new Crowd({sc,hide},'folk_headYou',LOOK.head(this.look),3);if(F.K.youCoat)return;
    // seen from close by, a coat and a belt that close over what is below them
    const one=[1,1,1],a=new Skinless(),b=new Skinless();a.stack([[-.13,.186,.135],[-.05,.178,.13],[.04,.162,.122],[.1,.156,.12],[.26,.175,.125],[.42,.205,.118],[.5,.165,.095],[.545,.07,.065],[.57,.06,.058]],(i,s,c)=>i>7?[.96,.94,.9]:s>.75&&Math.abs(c)<.35&&i>3?[.93,.93,.93]:one,18);for(const y of[0,.1,.22,.34])a.blob(.011,1,0,y,.129,[.5,.47,.4],[.5,.47,.4]);
    b.stack([[.03,.118,.1],[.1,.122,.105],[.26,.158,.135,.012],[.38,.172,.125,.008],[.46,.15,.095],[.51,.07,.06],[.54,.056,.054]],one,18);b.stack([[-.075,.176,.158],[-.01,.152,.135],[.055,.131,.113],[.056,.11,.09]],[.45,.42,.4],22);F.K.youCoat=new Crowd({sc,hide},'folk_youCoat',a,3);F.K.youTop=new Crowd({sc,hide},'folk_youTop',b,3)}
  // drawn like everybody else, in clothes of its own
  static draw(F,p,t){F.draw(p,t,false)}
  dress(p){const o=this.look,kid=o.size==='child';Object.assign(p,{woman:o.wear==='skirt',kid,work:0,sc:kid?.68:o.wear==='skirt'?.96:1,head:'You',c1:hex(o.top),c2:hex(o.low),tone:LOOK.tone(o),hold:o.hold==='none'?null:o.hold,wave:false,seed:7,w:0,hail:0});return p}
  person(){const st=this.st,F=st.world.life.folk;this.into(F,st.world.sc,st.world.hide);return this.dress(st.riders.person({kind:'m'}))}
  grid(q,g){const p=this.st.map.pos(g??q.s);return[p.x,p.z]}
  here(){const m=this.st.world.part.meta,f=this.st.foot;return[f.x+(m.dx||0),f.z+(m.dz||0)]}
  local(p){const m=this.st.world.part.meta;return[p[0]-(m.dx||0),p[1]-(m.dz||0)]}
  play(P,o){const s=this.now=new Stroll(this.st,P,o);this.st.cut=s;document.body.classList.add('cut');return s.gone}
  clear(){if(this.now){this.now.fin=1;if(this.now.dark)this.now.veil(0);this.now.done()}if(this.st.cut===this.now)this.st.cut=null;this.now=null;document.body.classList.remove('cut')}
  inside(w,p,m=40){return p[0]>m&&p[1]>m&&p[0]<w.X1-m&&p[1]<w.Z1-m}
  // From where the rider stands towards a place on the ride's grid. on: a last piece beside the other train follows, so this one stops short of it.
  walkTo(B,o){const w=this.st.world,A=[this.st.foot.x,this.st.foot.z],b=this.local(B),D=Math.hypot(b[0]-A[0],b[1]-A[1]);let e=b,part=0;
    if(!this.inside(w,b)||D>1500){part=1;let k=Math.min(1,160/D);while(k>.02&&!this.inside(w,[A[0]+(b[0]-A[0])*k,A[1]+(b[1]-A[1])*k]))k*=.8;e=[A[0]+(b[0]-A[0])*k,A[1]+(b[1]-A[1])*k];const r=w.town_.nearRoad?.(e[0],e[1],70);if(r&&this.inside(w,r.p,20))e=[r.p[0],r.p[1]]}
    const P=footway(w,A,e,this.st);if(!P||P.length<6)return null;let l=0;for(let i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const tail=o.on&&!part?Math.min(15,l*.4):0;return this.play(P,{...o,to:l-tail,clock:u=>o.clock?.(part?u*.6:u)})}
  // the last steps up to the car, in the other train's own landscape; from: where the walk began, on the grid
  board(from){const st=this.st,w=st.world,T=st.train,K=st.riders.kind;let E=null;for(const c of T.coaches)for(const e of[-1,1]){const m=c.m.computeWorldMatrix(true),s=st.riders.local(c,st.foot.x,st.foot.z)[0]<0?-1:1,q=BABYLON.Vector3.TransformCoordinates(V(s*(K.out+.55),0,e*K.door),m),d=Math.hypot(q.x-st.foot.x,q.z-st.foot.z);if(!E||d<E[2])E=[q.x,q.z,d]}
    const A=this.local(from),D=Math.hypot(A[0]-E[0],A[1]-E[1])||1,k=Math.min(1,55/D),a=[E[0]+(A[0]-E[0])*k,E[1]+(A[1]-E[1])*k];let P=this.inside(w,a,20)&&D>6?footway(w,a,E,this.st):null;
    if(P&&P.hard>1)P=null;if(!P){const s=w.life.folk.near(E[0],E[1]),n=14;P=[];for(let i=0;i<=n;i++){const q=w.line.off(clamp(s[0]-(n-i)*T.dir,1,w.line.len-1),s[1]+(st.line.electric?Math.sign(s[1])*(n-i)*.08:0));P.push([q[0],q[2],null])}}
    let l=0;for(let i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return this.play(P,{from:Math.max(0,l-14),to:l,back:1,hold:.7})}
  // ---- Customize avatar: a photographer's studio of its own, drawn instead of the ride while it is open
  panel(){const css=document.createElement('style');css.textContent=`
#dress{position:fixed;inset:0;z-index:7}#dstage{position:absolute;inset:0;touch-action:none;cursor:grab}#dbox{position:absolute;right:14px;top:14px;bottom:14px;width:min(430px,46vw);display:flex;flex-direction:column;background:#17332af7;border:1.5px solid var(--line);border-radius:8px;padding:14px 0 0;overflow:hidden}#dbox .gh{padding:0 18px}#drows{flex:1;overflow:auto;overscroll-behavior:contain;padding:0 18px 8px}#dbox h3{font-size:15px;font-weight:500;margin:11px 0 5px;color:var(--soft)}#dbox .g button{min-height:38px;padding:5px 10px;font-size:15px}#dbox .g .pic{display:flex;flex-direction:column;align-items:stretch;gap:4px;width:84px;padding:4px 4px 6px;font-size:14px;text-align:center;overflow:hidden}#dbox .pic i{display:block;aspect-ratio:1;border-radius:3px;background:#8a7d63 url(looks.webp?v=b3a43896) 0 0/600% 400%}#dbox .dye{width:38px;padding:0!important;border-radius:50%;border:2px solid #00000055}#dbox .dye[aria-checked=true]{outline:3px solid var(--gold);outline-offset:2px}#dbox [role=radio][aria-checked=true]:not(.dye){background:var(--gold);border-color:var(--gold);color:#1c2a20}#dfoot{padding:11px 18px 13px;border-top:1.5px solid var(--line)}
body.dressing>:not(#view):not(#dress){visibility:hidden}@media(max-width:760px){#dbox{left:0;right:0;bottom:0;top:auto;height:56dvh;width:auto;border-radius:12px 12px 0 0;border-width:1.5px 0 0}#dbox h2{font-size:21px}#dbox .g button{min-height:42px}#dbox .dye{width:42px}#dbox .g .pic{width:calc(25% - 6px);min-width:76px}#dfoot{padding-bottom:max(12px,env(safe-area-inset-bottom))}}`;document.head.append(css);
    const el=(t,a,p,x)=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;p.append(e);return e},D=this.box=el('div',{id:'dress',role:'dialog','aria-labelledby':'dh',hidden:''},document.body),S=el('div',{id:'dstage'},D),B=el('div',{id:'dbox'},D),h=el('div',{class:'gh'},B);el('h2',{id:'dh'},h,'Your avatar');const done=el('button',{class:'gold'},h,'Done');done.onclick=()=>this.open(false);this.doneB=done;
    const R=el('div',{id:'drows'},B),names={'#f0c8a4':'lightest','#54351f':'darkest'};this.btns=[];let pn=0;/* looks.webp: one picture per choice, 6 across, in the order of LOOK.rows */for(const[k,n,V_,sw]of LOOK.rows){el('h3',{id:'dl_'+k},R,n);const g=el('div',{class:'g',role:'radiogroup','aria-labelledby':'dl_'+k},R);V_.forEach((v,i)=>{const b=sw?el('button',{class:'dye',role:'radio',style:'background:'+v,'aria-label':`${n} ${i+1}${names[v]?', '+names[v]:''}`},g):el('button',{role:'radio',class:'pic'},g);if(!sw){const i=el('i',{'aria-hidden':'true',style:`background-position:${pn%6*20}% ${(pn/6|0)*100/3}%`},b);el('span',{},b,v[1]);pn++}const id=sw?v:v[0];this.btns.push([b,k,id]);b.onclick=()=>this.set({...this.look,[k]:id})})}
    const f=el('div',{class:'g',id:'dfoot'},B);el('button',{},f,'Surprise me').onclick=()=>this.set(LOOK.any());el('button',{},f,'Start over').onclick=()=>this.set({...LOOK.std});
    D.addEventListener('keydown',e=>{if(e.key==='Escape')this.open(false);if(/^Arrow/.test(e.key)&&e.target.getAttribute('role')==='radio'){const G=[...e.target.parentElement.children],i=G.indexOf(e.target)+(/Right|Down/.test(e.key)?1:-1),b=G[(i+G.length)%G.length];b.focus();b.click();e.preventDefault()}if(e.key==='Tab'){const Q=[...D.querySelectorAll('button')],a=Q[0],z=Q[Q.length-1];if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}}e.stopPropagation()});
    let q=null;S.onpointerdown=e=>{q=e.clientX;S.setPointerCapture(e.pointerId)};S.onpointermove=e=>{if(q==null)return;this.turn-=(e.clientX-q)*.011;q=e.clientX;this.idle=0};S.onpointerup=S.onpointercancel=()=>{q=null};
    // the button beside "Just ride" on the front page
    const b=document.createElement('button');b.id='youb';b.textContent='Customize avatar';b.onclick=()=>this.open(true);document.getElementById('go2').after(b);const c=document.createElement('button');c.textContent='Your avatar';c.id='pyou';c.onclick=()=>this.open(true);document.getElementById('pjust').before(c);const e=document.createElement('button');e.textContent='Your avatar';e.onclick=()=>{this.st.small?.roll();this.open(true)};document.getElementById('mextra').prepend(e)}
  paint(){for(const[b,k,v]of this.btns)b.setAttribute('aria-checked',this.look[k]===v)}
  set(o){this.look=LOOK.clean(o);try{localStorage.setItem('ride-avatar',JSON.stringify(this.look))}catch(e){}this.paint();if(this.S){this.into(this.S.F,this.S.sc,this.S.hide);this.dress(this.S.p)}this.wave=1.6}
  open(on){if(on===!this.box.hidden)return;if(on){this.back=document.activeElement;this.studio();this.box.hidden=false;document.body.classList.add('dressing');this.paint();this.turn=-.45;this.idle=5;this.wave=1.6;this.doneB.focus()}else{this.box.hidden=true;document.body.classList.remove('dressing');const S=this.S;this.S=null;S.sc.dispose();this.back?.focus?.()}}
  studio(){const st=this.st,main=st.scene,sc=new BABYLON.Scene(st.engine);BABYLON.EngineStore._LastCreatedScene=main;sc.clearColor=new BABYLON.Color4(.33,.3,.25,1);sc.skipPointerMovePicking=true;
    const cam=new BABYLON.FreeCamera('you',V(0,1.25,4.2),sc);cam.minZ=.1;cam.maxZ=60;cam.fov=.62;cam.inputs.clear();cam.rotation.set(.055,Math.PI,0);
    const hemi=new BABYLON.HemisphericLight('youh',V(0,1,0),sc);hemi.intensity=.75;hemi.groundColor=new BABYLON.Color3(.5,.44,.36);const sun=new BABYLON.DirectionalLight('yous',V(-.5,-.7,-.75).normalize(),sc);sun.intensity=.75;sun.diffuse=new BABYLON.Color3(1,.95,.85);
    const hide=new BABYLON.StandardMaterial('youm',sc);hide.specularColor=new BABYLON.Color3(.05,.05,.04);hide.backFaceCulling=false;
    // a painted cloth behind and under the sitter
    {const g=new Geo(),N=28,M=14,col=(x,y)=>{const d=Math.exp(-(x*x*.1+(y-1.5)**2*.17));return[.27+.4*d,.25+.36*d,.2+.28*d]};for(let i=0;i<N;i++)for(let j=0;j<M;j++){const p=(a,b)=>{const x=-9+18*a/N,s=b/M*13;return s<5?[x,0,4-s]:s<7?[x,(s-5)**2*.32,4-s]:[x,1.28+(s-7)*1.1,-3-(s-7)*.05]},Q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];g.face(Q,Q.map(q=>q[1]>0||q[2]<-1?col(q[0],q[1]):mix([.42,.36,.27],col(q[0],0),clamp((2-q[2])/4,0,1))),[0,1,1])}const m=g.mesh('cloth',sc,null),t=new BABYLON.StandardMaterial('clothm',sc);t.disableLighting=true;t.emissiveColor=new BABYLON.Color3(1,1,1);t.backFaceCulling=false;m.material=t;
      const s=new BABYLON.StandardMaterial('youshade',sc);s.disableLighting=true;s.diffuseColor=new BABYLON.Color3(0,0,0);s.alpha=.12;for(const r of[.5,.38,.27]){const d=BABYLON.MeshBuilder.CreateDisc('d',{radius:r,tessellation:28},sc);d.rotation.x=Math.PI/2;d.position.y=.006+(.5-r)*.02;d.material=s}}
    const bird=()=>{const g=new Skinless();g.box(.01,.01,.01,0,0,0,[1,1,1]);return g},F=Object.create(Folk.prototype);Object.assign(F,{w:{sc,hide,life:{birdShape:()=>[bird(),bird()]}}});F.parts();this.S={sc,cam,hide,F};this.into(F,sc,hide);
    this.S.p=this.dress({x:0,y:0,z:0,ry:0,act:'stand',v:0,ph:.6,look:0,w:0,tw:0,we:1})}
  show(dt){const S=this.S,p=S.p,e=this.st.engine,W=e.getRenderWidth(),H=e.getRenderHeight(),r=e.getRenderingCanvas().getBoundingClientRect(),b=document.getElementById('dbox').getBoundingClientRect(),low=b.width>r.width*.8;S.t=(S.t||0)+dt;
    // the sitter stands in the middle of what the panel leaves free
    S.cam.viewport=low?new BABYLON.Viewport(0,1-b.top/r.height,1,b.top/r.height):new BABYLON.Viewport(0,0,1,1);const vh=low?b.top:r.height,vw=low?r.width:b.left,tall=p.sc*1.9;S.cam.fov=.62;const d=Math.max(tall*1.13/2/Math.tan(.31),.95/2/Math.tan(.31)*vh/vw);S.cam.position.set(low?0:-(r.width-vw)/2/r.height*2*Math.tan(.31)*d,tall*.5+.12,d);S.cam.rotation.set(.045,Math.PI,0);S.sc.autoClear=true;
    if((this.idle+=dt)>6)this.turn=-.1-Math.cos((this.idle-6)*.35)*.35;p.ry+=(this.turn-p.ry)*Math.min(1,dt*7);this.wave=Math.max(0,this.wave-dt);p.w+=((this.wave>0?1:0)-p.w)*Math.min(1,dt*6);p.look=Math.sin(S.t*.5)*.12;
    You.draw(S.F,p,S.t);for(const k in S.F.K)S.F.K[k].flush();S.sc.render()}
}

// ---- the trip: what happens between two trains
{const T=Trip.prototype,W=PlanWindow.prototype,N=Night.prototype,o={walk:T.walk,next:T.next,board:T.board,end:T.end,platform:T.platform,card:W.card,list:W.list,run:N.run};
// on a change of trains the rider is seen walking; without a landscape to walk in (the page is in the background) it goes as it did before
T.walk=function(l,first){if(this.hop&&!first&&!this.st.away&&this.stroll(l,true))return;return o.walk.call(this,l,first)};
T.next=function(hop,awake){const l=this.leg,p=this.plan.legs[this.i-1];if(hop&&!awake&&this.state==='change'&&l&&!l.walk&&p&&!p.walk&&!this.st.away){const q=this.place(l.from,l.dir,true,l);this.auto=0;if(q&&q.line!==this.st.line&&this.stroll({walk:1,here:1,from:l.from,to:l.from,dep:this.now,arr:Math.min(this.now+2,Math.max(this.now,l.dep-1))},true))return}return o.next.call(this,hop,awake)};
T.stroll=function(l,hop){const st=this.st,Y=st.you,n=l.here?this.leg:this.plan.legs[this.i+1],q=n&&!n.walk?this.place(l.to,n.dir,true,n):this.place(l.to,1);if(st.busy||st.cut||!q)return false;const g=n&&!n.walk?this.goal(q,n.dir):this.goal(q,1),B=Y.grid(q);
  this.state='stroll';this.wk=l;this.auto=0;if(st.view!=='foot')this.view=st.view;const me=this.me=(this.me||0)+1,t0=this.now,t1=Math.max(t0,t0+(l.arr-l.dep)),still=()=>this.me===me&&this.state==='stroll';this.ui.card();
  (async()=>{let from,p=null;await st.fade(()=>{if(st.away||!still())return;if(st.view!=='foot')st.setView('foot');st.hold();from=Y.here();st.ahead?.(n&&n.dir<0?g+(lineAt(g).loop?89:16):g);
      if(Math.hypot(from[0]-B[0],from[1]-B[1])>8)p=Y.walkTo(B,{on:hop&&!!n&&!n.walk,clock:u=>{const m=t0+(t1-t0)*u;if(still()&&(m|0)!==(this.now|0))this.now=m}})});
    if(p)await p;if(!still())return;if(!l.here)this.i++;this.now=Math.max(this.now,t1);this.from=st.away?null:from;const x=this.leg,go=()=>{const h=this.hop;this.hop=hop;this.begin();this.hop=h};
    // straight into the other train the last picture stands until board() has made it dark; otherwise the rider's own view comes back first
    if(st.away){Y.clear();go()}else if(x&&!x.walk&&hop&&!Planner.night(this.now,x.dep))go();else{await st.fade(()=>{Y.clear()});if(still())go()}})();return true};
T.board=function(first){const f=this.from,st=this.st;this.from=null;if(!f||st.away)return o.board.call(this,first);const l=this.leg,q=this.S[0].q,v=this.view&&this.view!=='foot'?this.view:'seat',me=this.me=(this.me||0)+1,mine=()=>this.me===me&&this.state==='board';this.state='board';this.last_=1;
  (async()=>{let p=null;await st.fade(()=>new Promise(r=>{st.you.clear();st.jump(this.goal(q,l.dir),()=>{this.stop=this.S[0];if(this.now<l.dep-1||this.now>l.dep)this.now=l.dep-.6;st.setAuto(true);st.wait=6;st.setView('foot');if(!st.away)try{p=st.you.board(f)}catch(e){console.error(e)}this.ui.card();r()},l.dir)}));if(p)await p;if(!mine()){this.last_=0;return}await st.fade(()=>{st.you.clear();this.last_=0;if(mine()){st.setView(v);this.ui.card()}})})()};
T.platform=function(first){this.from=null;if(this.st.you.now)this.st.you.clear();return o.platform.call(this,first)};
T.end=function(say){this.me=(this.me||0)+1;this.from=null;this.last_=0;if(this.st.you?.now)this.st.you.clear();return o.end.call(this,say)};
W.card=function(say){const T=this.trip,s=T.state,c=this.$('trip');if(s!=='stroll'&&!(s==='board'&&T.last_)){o.card.call(this,say);
    if(s==='walk'&&T.leg){const h=[...c.querySelectorAll('button')].find(b=>b.textContent==='Hop there');if(h){const b=document.createElement('button');b.textContent='Walk there';b.className='gold';h.classList.remove('gold');b.onclick=()=>T.stroll(T.leg,T.hop);h.before(b)}}return}
  c.hidden=false;c.textContent='';const el=(t,x,p,k)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(k)e.className=k;p.append(e);return e},Y=this.st.you;
  if(s==='board'){el('b',`${carOf(T.leg.t,1)} to ${T.leg.to}`,c);el('p',T.leg.t.name,c);const g=el('div',null,c,'g');el('button','Get aboard',g,'gold').onclick=()=>Y.now?.skip();el('button','End trip',g).onclick=()=>T.end();return}
  const l=T.wk,n=l.here?T.leg:T.plan.legs[T.i+1];el('b',l.here?`Changing at ${l.to}`:`Walking to ${l.to}`,c);el('p',(l.here?'':`${Planner.miles(l)} miles, about ${spanOf(Math.max(1,l.arr-l.dep))}.`)+(n&&!n.walk?` Your ${n.t.car?'car':'train'} leaves at ${clockOf(n.dep,false)}.`:''),c);const g=el('div',null,c,'g');el('button','Skip the walk',g,'gold').onclick=()=>Y.now?.skip();if(!l.here)el('button','See all of it',g).onclick=e=>{Y.now?.whole();e.target.remove()};el('button','End trip',g).onclick=()=>T.end()};
// beside "Ride this" in the planner
// it is the rider who goes in at the hotel door
N.run=function(...a){const r=o.run.apply(this,a);if(this.st.you){const m=this.st.you.person();m.act='stand';this.man=m}return r}}
{const d=Folk.prototype.draw;Folk.prototype.draw=function(p,t,seen){const K=this.K;if(p.head!=='You'||!K.youCoat)return d.call(this,p,t,seen);const c=K.coat,b=K.blouse;K.coat=K.youCoat;K.blouse=K.youTop;try{d.call(this,p,t,seen)}finally{K.coat=c;K.blouse=b}}}
