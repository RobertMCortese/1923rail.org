// The rider's figure in the manner of an animated film: big eyes, a round face, soft cloth, and a walk whose feet stay where they are put.
// Loads after avatar.js. Everything here is this project's own design. FILM.on switches between this figure and the plain one.
'use strict';
const FILM=(()=>{
const {sin,cos,PI,hypot,exp,abs,max,min,sqrt,atan2,acos,round}=Math,TAU=PI*2,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},G=(x,a,y,b)=>exp(-(x*x)/(a*a)-(y*y)/(b*b)),mul=(c,k)=>c.map((v,i)=>v*(k.length?k[i]:k));
// a grid of points bent into a skin, with normals taken from the grid itself. fn(u,v) gives [point, color]; u runs round, v runs along
class Soft extends Geo{
  surf(fn,nu,nv,o={}){const Q=Soft.q;if(Q<.06){nu=nu>14?max(6,round(nu*.09)):max(5,round(nu*.6));nv=nv>14?max(4,round(nv*.09)):max(2,round(nv*.6))}else if(Q<1){nu=nu>9?max(8,round(nu*Q)):nu;nv=nv>9?max(8,round(nv*Q)):nv}const P=[],C=[];for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const[p,c]=fn(j===nu&&!o.open?0:j/nu,i/nv);P.push(p);C.push(c)}
    const at=(i,j)=>{if(o.open)j=clamp(j,0,nu);else j=(j+nu)%nu;return P[clamp(i,0,nv)*(nu+1)+j]},N=[];let mx=0,my=0,mz=0;for(const p of P){mx+=p[0];my+=p[1];mz+=p[2]}mx/=P.length;my/=P.length;mz/=P.length;let s=0;
    for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){let n=[0,0,0],l=0;for(const k of[0,1,-1,2,-2]){const I=clamp(i+k,0,nv),a=at(I,j-1),b=at(I,j+1),c=at(I-1,j),d=at(I+1,j),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];l=hypot(...n);if(hypot(...u)>1e-5&&l>1e-10)break}n=n.map(q=>q/(l||1));N.push(n);const p=P[i*(nu+1)+j];s+=n[0]*(p[0]-mx)+n[1]*(p[1]-my)+n[2]*(p[2]-mz)}
    // at a closed end all the points are one: give them one normal
    for(const i of[0,nv]){const a=at(i,0),b=at(i,nu>>2),c=at(i,nu>>1);if(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])+hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])<1e-4){const m=[0,0,0];for(let j=0;j<nu;j++)N[i*(nu+1)+j].forEach((v,k)=>m[k]+=v);const l=hypot(...m)||1;for(let j=0;j<=nu;j++)N[i*(nu+1)+j]=m.map(v=>v/l)}}
    const f=(o.flip?-1:1)*(s<0?-1:1),b=this.p.length/3;P.forEach((p,k)=>this.vert(p,N[k].map(v=>v*f),C[k]));for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const a=b+i*(nu+1)+j,d=a+nu+1;this.i.push(a,a+1,d+1,a,d+1,d)}return this}
  mesh(name,sc,mat){const m=new BABYLON.Mesh(name,sc),d=new BABYLON.VertexData();d.positions=new Float32Array(this.p);d.normals=new Float32Array(this.n);d.colors=new Float32Array(this.c);d.indices=new Uint32Array(this.i);d.applyToMesh(m,!!this.live);m.material=mat;m.isPickable=false;m.hasVertexAlpha=false;return m}
  // smooth profile through rows [y, half width, half depth, z]; bend(u,y,x,z) may move a point
  lathe(S,col,nu=28,nv=S.length*5,bend){const F=typeof col==='function'?col:()=>col;return this.surf((u,v)=>{const q=spline(S,v),a=u*TAU,s=sin(a),c=cos(a);let p=[c*q[1],q[0],s*q[2]+(q[3]||0)];if(bend)p=bend(p,a,v,q)||p;return[p,F(a,v,p)]},nu,nv)}
  // a rounded cord through points [x,y,z,r]
  cord(S,col,nu=10,nv=S.length*4,flat=1){const F=typeof col==='function'?col:()=>col;let k=null;return this.surf((u,v)=>{const q=spline(S,v),e=.004,a=spline(S,max(0,v-e)),b=spline(S,min(1,v+e)),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,t=d.map(w=>w/l),h=abs(t[2])>.85?[1,0,0]:[0,0,1];let s=[t[1]*h[2]-t[2]*h[1],t[2]*h[0]-t[0]*h[2],t[0]*h[1]-t[1]*h[0]];const m=hypot(...s)||1;s=s.map(w=>w/m);const w=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],r=q[3]*sqrt(max(0,1-max(0,abs(v*2-1)*1.0-.0)**14)),A=u*TAU,c=cos(A)*r,n=sin(A)*r*flat;return[[q[0]+s[0]*c+w[0]*n,q[1]+s[1]*c+w[1]*n,q[2]+s[2]*c+w[2]*n],F(v,A)]},nu,nv)}
  ball(x,y,z,a,b,c,col,nu=16,nv=12,bend){const F=typeof col==='function'?col:()=>col;return this.surf((u,v)=>{const t=v*PI,p=u*TAU;let d=[sin(t)*cos(p),cos(t),sin(t)*sin(p)];const k=bend?bend(d):1;return[[x+d[0]*a*k,y+d[1]*b*k,z+d[2]*c*k],F(d)]},nu,nv)}
  // a box with soft edges
  brick(w,h,d,x,y,z,col,e=.18,n=20){const F=typeof col==='function'?col:()=>col,q=v=>Math.sign(v)*abs(v)**e;return this.surf((u,v)=>{const t=v*PI,p=u*TAU,s=q(sin(t)),D=[s*q(cos(p)),q(cos(t)),s*q(sin(p))];return[[x+D[0]*w/2,y+D[1]*h/2,z+D[2]*d/2],F(D)]},n*2,n)}
}
Soft.q=1;const spline=(S,v)=>{const n=S.length-1,u=clamp(v,0,1)*n,k=min(n-1,Math.floor(u)),t=u-k,a=S[max(0,k-1)],b=S[k],c=S[k+1],d=S[min(n,k+2)],o=[];for(let e=0;e<4;e++){const A=a[e]||0,B=b[e]||0,C=c[e]||0,D=d[e]||0;o.push(B+.5*t*(C-A+t*(2*A-5*B+4*C-D+t*(3*(B-C)+D-A))))}return o};
const LEG=[.40,.375],ANK=.072,HIP=.845,ARM=[.235,.215];

// ---- the head. y is measured from the top of the neck, the face looks along z
const Y0=.168;
const skull=(d,f)=>{let x=d[0]*.126,y=d[1]*.152,z=d[2]*.132;const j=sm(.03,-.15,y);x*=1-(f.fem?.27:.18)*j;z*=1-(z<0?.34:.1)*j;x*=1-.06*sm(.06,.15,y);const F=sm(.1,.62,d[2]),X=abs(x);
  if(F>0){let q=.013*G(X-.066,.034,y+.05,.03)-.015*G(X-.052,.036,y-.008,.032)+(f.fem?.026:.032)*G(x,f.fem?.0155:.019,y+.030,.0165)+.010*G(x,.013,y-.004,.03)+.006*G(X-.017,.009,y+.038,.009)+.006*G(x,.034,y+.128,.024)+.007*G(x,.036,y+.082,.022)+.006*G(X-.05,.05,y-.06,.02);
    z+=F*q}
  return[x,y+Y0,z]};
const skinAt=(d,f)=>{const p=skull(d,f),x=p[0],y=p[1]-Y0,X=abs(x),F=sm(0,.5,d[2]);let r=F*(.42*G(X-.068,.028,y+.045,.024)+.25*G(x,.02,y+.036,.016));let c=f.skin.map((v,i)=>v*(1+r*[.05,-.24,-.22][i]));
  if(f.stub)c=mix(c,mul(c,[.80,.80,.82]),F*.55*sm(-.05,-.075,y+.35*max(0,X-.05)));const ao=1-.30*sm(-.09,-.15,y)*sm(.7,-.4,d[2])-(f.brim?.20*sm(.035,.10,y):0);return c.map(v=>v*ao)};
// the z of the face over (x,y)
const over=(x,y,f)=>{let a=x/.126,b=y/.152;for(let i=0;i<9;i++){const l=a*a+b*b;if(l>.98){a*=.985/sqrt(l);b*=.985/sqrt(l)}const p=skull([a,b,sqrt(max(.0,1-a*a-b*b))],f);a+=(x-p[0])/.126;b+=(y+Y0-p[1])/.152}const p=skull([a,b,sqrt(max(0,1-a*a-b*b))],f);return p[2]};
const EYE={x:.0505,y:.006,r:.0345};
const streak=(h,a,k=1)=>mul(h,1+k*(.17*sin(a*23+sin(a*7)*2)+.10*sin(a*57+1)));
function head(o,f){const g=new Soft(),h=f.hair;
  // rings are close together over the face and wide apart behind it
  g.surf((u,v)=>{const t=PI*(v*.62+.38*v**2.2),p=u*TAU,d=[sin(t)*cos(p),sin(t)*sin(p),cos(t)];return[skull(d,f),skinAt(d,f)]},72,64);
  // neck
  g.lathe([[-.075,.047,.047,-.020],[-.03,.047,.048,-.017],[.03,.05,.052,-.012],[.08,.055,.06,-.008]],(a,v)=>mul(f.skin,.72+.2*(1-v)),20,8);
  for(const e of[-1,1]){// ears
    g.ball(e*.121,Y0-.022,-.012,.013,.034,.024,d=>mul(f.skin,[1.0,.90-.10*max(0,d[0]*e),.88-.12*max(0,d[0]*e)]),14,12,d=>1-.0*d[1]+.12*max(0,d[1]));
    if(o.face==='specs'){const w=hex('#4a4238'),P=[];for(let i=0;i<=16;i++)P.push([e*.0515+cos(i/16*TAU)*.041,Y0+.004+sin(i/16*TAU)*.039,.147+.0*i,.0026]);g.cord(P,w,6,48);g.cord([[e*.092,Y0+.006,.146,.0024],[e*.118,Y0+.004,.09,.0024],[e*.129,Y0+.002,0,.0024]],w,6,10)}}
  if(o.face==='specs')g.cord([[-.011,Y0+.01,.149,.0024],[0,Y0+.016,.152,.0024],[.011,Y0+.01,.149,.0024]],hex('#4a4238'),6,8);
  hairdo(g,o,f);hat(g,o,f);
  if(o.face==='tache'||o.face==='beard')for(const e of[-1,1])g.cord([[e*.002,-.061,.0085],[e*.02,-.0625,.0105],[e*.04,-.071,.0078],[e*.055,-.066,.0016]].map(([x,y,r])=>[x,Y0+y,over(x,y,f)+.004,r]),v=>streak(h,v*2),10,22,.8);
  if(o.face==='beard')g.surf((u,v)=>{const t=.02+v*(PI*.62),p=u*TAU,d=[sin(t)*cos(p),sin(t)*sin(p),cos(t)];const q=skull(d,f),X=abs(q[0]),y=q[1]-Y0,m=sm(-.045,-.09,y+.55*max(0,.09-X)*0+(X>.075?-.03:0))-1.2*G(q[0],.03,y+.082,.010),k=m>.02?.016*m:-.012,s=1+k/.13;return[[q[0]*s,Y0+y*s-(k>0?k*.6:0),q[2]*s],streak(h,p*1.5+y*30)]},64,40);
  return g}
// an eyebrow, about its own middle
const BROW=.054;
function brow(f,e){const g=new Soft(),B=f.fem?[[.020,.052,.0042],[.043,.063,.0062],[.066,.063,.005],[.086,.053,.0015]]:[[.018,.052,.0058],[.041,.062,.0078],[.067,.061,.0060],[.087,.051,.0016]];g.cord(B.map(([x,y,r])=>[e*(x-BROW),y,over(e*x,y,f)+.003,r]),v=>streak(mul(f.hair,.72),v*4),8,18,.62);return g}
// the mouth is shaped anew whenever the feeling changes: c how far the corners turn up, m how open, w how wide
const chart=f=>{const W=17,H=15,Z=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++)Z.push(over(-.064+i*.008,-.142+j*.008,f));return(x,y)=>{const a=clamp((x+.064)/.008,0,W-1.001),b=clamp((y+.142)/.008,0,H-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*W+i;return(Z[k]*(1-u)+Z[k+1]*u)*(1-v)+(Z[k+W]*(1-u)+Z[k+W+1]*u)*v}};
function mouth(f,z,{c=.5,m=0,w=1}){const g=new Soft();g.live=1;const L=mix(f.skin,f.fem?[.74,.24,.24]:[.62,.28,.24],f.fem?.6:.36),W=.036*w,mid=-.081+.0035*c,cv=x=>c*.0125*((x/W)**2-.35),up=t=>.0085*m*(1-t*t),dn=t=>-.030*m*(1-t*t)**.8;
  const row=(k,dy,r,n)=>Array.from({length:11},(_,i)=>{const t=i/5-1,x=t*W*k,y=mid+cv(x)+dy(t);return[x,Y0+y,z(x,y)+(n||.0006),r*(1-.78*t*t)]});
  // inside: dark, with the upper teeth and the tongue
  g.surf((u,v)=>{const t=u*2-1,x=t*W*.97,a=mid+cv(x)+up(t),b=mid+cv(x)+dn(t),y=a+(b-a)*v,h=a-b;let k=mix([.20,.05,.05],[.10,.02,.025],v);const d=v*h;if(h>.004)k=mix(k,[.95,.93,.89],sm(.0105,.0085,d)*sm(.84,.74,abs(t)));if(h>.012)k=mix(k,[.72,.30,.30],sm(.60,.74,v)*sm(.66,.5,abs(t)));return[[x,Y0+y,z(x,y)+.0014*(1-t*t)-.004*t**8],k]},44,26,{open:1});
  g.cord(row(.86,t=>dn(t)-.0062,.0060),L,8,22,.72);g.cord(row(.95,t=>up(t)+.0050,.0044),mul(L,.9),8,22,.72);const dk=mul(L,.40);g.cord(row(1.1,t=>m>.05?up(t):0,.0017,.0014),dk,6,22);return g}
// hair is a second skin over the skull: thick where hair grows, under the surface where it does not
function hairdo(g,o,f){const h=f.hair,c=o.cut;if(c==='none')return;const under=o.hat!=='none',long={bob:-.125,long:-.30}[c];
  const edge=(d,q)=>{const y=q[1]-Y0,a=atan2(abs(d[0]),d[2]);// the hairline: high over the brow, down before the ear, low at the nape
      return y-(a<.95?.088-.030*sm(.35,.95,a):a<1.55?.058-.115*sm(1.0,1.5,a):-.057+.03*G(a-1.72,.16,0,1)-.03*sm(1.8,2.5,a))};
  g.surf((u,v)=>{const t=PI*v,p=u*TAU+PI/2,d=[sin(t)*cos(p),cos(t),sin(t)*sin(p)];let q=skull(d,f);const m=sm(-.012,.03,edge(d,q)),up=sm(.0,.12,q[1]-Y0),rip=.0022*sin(p*19+d[1]*3)+.0014*sin(p*41);let k=m>0?m*(.013+.012*up*(under?.2:1)+rip)-.004:Soft.q<.2?-.03:-.006;const s=1+k/.13;return[[q[0]*s,Y0+(q[1]-Y0)*s,q[2]*s],mul(streak(h,p*1.2+d[1]*2),.8+.3*max(0,d[1]))]},84,44);
  const lock=(P,r=1)=>g.cord(P.map(p=>[p[0],Y0+p[1],p[2],p[3]*r]),(v,A)=>streak(h,A*.9+v),12,22);
  // a parting swept to both sides over the brow
  if(!under||c==='bob')for(const e of[-1,1])lock([[e*-.01,.137,.075,.012],[e*.045,.118,.098,.022],[e*.088,.075,.082,.021],[e*.118,.02,.045,.013],[e*.121,-.02,.02,.003]]);
  else if(f.fem)for(const e of[-1,1])lock([[e*.02,.095,.115,.008],[e*.062,.082,.105,.014],[e*.1,.045,.07,.014],[e*.119,-.005,.035,.008],[e*.117,-.03,.03,.002]]);
  if(c==='bun'){const y=under?-.035:.10,z=under?-.158:-.13;g.ball(0,Y0+y,z,.062,.058,.052,d=>streak(h,atan2(d[1],d[0])*1.2+hypot(d[0],d[1])*9),28,20,d=>1+.03*sin(atan2(d[1],d[0])*2+hypot(d[0],d[1])*11))}
  if(long){const w=c==='long';g.surf((u,v)=>{const a=(u*1.42+.79)*PI,b=v,y=.06+(long-.06)*b,out=w?.0:.022*sin(b*PI),r=1+.10*sin(b*PI*.8)+(w?-.18*sm(.45,1,b):-.10*sm(.75,1,b)),rip=.004*sin(a*17+b*2),A=a;return[[cos(A)*(.129+out+rip)*r,Y0+y,sin(A)*(.133+out+rip)*r-.006-(w?.02*b:0)],mul(streak(h,A*1.3+b),.95-.2*b)]},60,20,{open:1})
    // the inside, so that it has some body
    g.surf((u,v)=>{const A=(u*1.42+.79)*PI,y=.02+(long-.018)*v;return[[cos(A)*.112*(w?1-.2*v:1),Y0+y,sin(A)*.115*(w?1-.2*v:1)-.012],mul(h,.45)]},30,6,{open:1})}
  if(c==='braids')for(const e of[-1,1]){const P=i=>[e*(.122+.012*sin(i*.35)),-.055-i*.0265,-.005+i*.0055];for(let i=0;i<8;i++){const q=P(i);for(const s of[-1,1])g.ball(q[0]+s*.008*e,Y0+q[1]+(s>0?.012:0),q[2]+.004*s,.0175-i*.0006,.02,.0165,d=>streak(h,d[0]*3+d[1]*4+s),10,8)}const q=P(8.1);g.ball(q[0],Y0+q[1],q[2],.013,.011,.013,hex('#c7667a'),10,8);g.ball(q[0],Y0+q[1]-.026,q[2],.014,.024,.013,d=>streak(h,d[0]*4),10,8)}}
function hat(g,o,f){if(o.hat==='none')return;const c=f.felt,y=Y0+.078,weave=(a,v,k)=>mul(c,1+.07*sin(v*k)+.035*sin(a*60)),g2=new Soft(),dark=mul(c,.5);
  const crown=(H,r,top,dent=0,fab)=>{g2.lathe([[y-.004,r,r*1.06],[y+.02,r*1.0,r*1.06],[y+H*.6,r*.97,r*1.03],[y+H*.93,r*top,r*top*1.07],[y+H,r*top*.86,r*top*.92],[y+H-dent*.5,r*top*.4,r*top*.5],[y+H-dent,.001,.001]],(a,v,p)=>fab?weave(a,p[1],620):mul(c,.93+.1*v),44,40)},
    band=(h,r,k)=>g2.lathe([[y,r*1.0,r*1.06],[y+.002,r*1.035,r*1.095],[y+h*.5,r*1.035,r*1.095],[y+h,r*1.02,r*1.08],[y+h+.002,r*.98,r*1.03]],k,44,12),
    brim=(R,dip,curl,fab)=>{for(const s of[0,1])g2.surf((u,v)=>{const a=u*TAU,r=.118+(R-.118)*v,w=sm(0,1,v),yy=y+.006-dip*w*w+curl*w*w*w*(cos(a*2)<0?.4:1)*abs(cos(a))**1.5+.006*w*sin(a*3+1)-s*.005*sqrt(max(0,1-v**8));return[[cos(a)*r,yy,sin(a)*r*1.05],s?mul(fab?weave(a,v,150):c,.55+.2*v):fab?weave(a,v,150):c]},60,22,{flip:0});
      g2.cord(Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[cos(a)*R,y+.0035-dip+curl*(cos(a*2)<0?.4:1)*abs(cos(a))**1.5+.006*sin(a*3+1),sin(a)*R*1.05,.0036]}),mul(c,.82),6,64)};
  const R=.139;
  if(o.hat==='cap'){// a soft eight-piece cap, fuller at the sides, with a stiff peak
    g2.lathe([[y-.014,.128,.136,-.004],[y+.004,.137,.145,-.004],[y+.032,.154,.162,-.006],[y+.058,.143,.150,-.004],[y+.076,.098,.105,.0],[y+.084,.042,.05,.002],[y+.086,.001,.001,.002]],(a,v,p)=>mul(c,(1-.22*exp(-((((a/TAU*8)%1+1)%1-.5)**2)*900)*sm(.05,.3,v))*(1+.05*sin(p[0]*420)*sin(p[2]*420+p[1]*420))),64,34,(p,a,v)=>[p[0],p[1]+.028*sm(.05,-.16,p[2])*-1*sm(.25,.6,v)+.012*sm(0,.15,p[2]),p[2]]);
    for(const s of[0,1])g2.surf((u,v)=>{const a=(.14+u*.72)*PI,r=1+v*.36*sin((a/PI-.14)/.72*PI)**.6;return[[cos(a)*.134*(1+.12*v),y+.004-s*.005-.016*v*v-.012*cos(a)**2*v,sin(a)*.134*r+.004],mul(c,s?.5:.86)]},30,8,{open:1});g2.ball(0,y+.1,.006,.011,.007,.011,mul(c,.8),12,8)}
  if(o.hat==='boater'){g2.lathe([[y,R,R*1.07],[y+.05,R,R*1.07],[y+.082,R*.995,R*1.06],[y+.088,R*.97,R*1.03],[y+.089,R*.5,R*.55],[y+.089,.001,.001]],(a,v,p)=>weave(a,p[1]+hypot(p[0],p[2])*.5,560),48,34);brim(.215,0,0,1);band(.045,R,hex('#26324a'))}
  if(o.hat==='fedora'){crown(.125,R,.80,.02);brim(.212,.010,.030);band(.034,R,dark);for(const e of[-1,1])g2.brick(.001,.001,.001,0,y,0,c)}
  if(o.hat==='wide'){crown(.105,R,.86,.004,1);brim(.285,.022,.018,1);band(.03,R,dark)}
  if(o.hat==='flowers'){crown(.082,R,.88,.002,1);brim(.262,.012,.02,1);band(.03,R,mul(c,.6));
    for(let i=0;i<11;i++){const a=i*.56-1.1+.1*sin(i*5),r=.158,x=sin(a)*r,z=cos(a)*r*1.05,Y=y+.034+.006*sin(i*3);if(i%3===2){for(const s of[-1,0,1])g2.cord([[x,Y-.008,z,.002],[x+sin(a+s*.8)*.022,Y+.010,z+cos(a+s*.8)*.022,.0125],[x+sin(a+s*.8)*.048,Y+.004,z+cos(a+s*.8)*.048,.001]],v=>mul(hex('#6f8a52'),.75+.4*v),8,12,.35);continue}
      const k=hex(i%2?'#d98a94':'#c46a78'),s=.8+.25*hash(i,3);for(let n=0;n<3;n++)for(let m=0;m<5;m++){const b=m/5*TAU+n*.7,q=(.021-.0065*n)*s;const px=cos(b)*q,py=sin(b)*q,ca=cos(a),sa=sin(a);g2.ball(x+px*ca+sa*(.006+n*.006),Y+py,z-px*sa+ca*(.006+n*.006),.0125*s,.0125*s,.0105*s,d=>mul(k,.72+.22*n*.6+.24*max(0,d[1])),9,7)}}}
  if(o.hat==='cloche'){g2.lathe([[y-.055,.158,.166,-.006],[y-.045,.150,.160,-.006],[y-.018,.142,.152,-.006],[y+.02,.143,.152,-.006],[y+.06,.136,.143,-.006],[y+.092,.098,.104,-.004],[y+.106,.045,.05,-.004],[y+.108,.001,.001,-.004]],(a,v)=>v>.27&&v<.42?dark:mul(c,.92+.12*v),52,44,(p,a,v)=>[p[0],p[1]+(1-v)**2*.030*sin(a),p[2]]);for(let m=0;m<6;m++){const b=m/6*TAU;g2.ball(.146,y+.008+sin(b)*.016,.03+cos(b)*.016,.009,.013,.013,d=>mul(hex('#d98a94'),.8+.25*d[1]),9,7)}g2.ball(.153,y+.008,.03,.007,.008,.008,hex('#e8c878'),8,6)}
  // worn a little to one side and back
  const T={cap:[-.17,-.05],boater:[-.09,.06],fedora:[.03,-.07],wide:[-.13,.04],flowers:[-.12,.07],cloche:[0,0]}[o.hat],M=BABYLON.Matrix.Translation(0,-y,0).multiply(BABYLON.Matrix.RotationYawPitchRoll(0,T[0],T[1])).multiply(BABYLON.Matrix.Translation(0,y+.002,0));g.m=M;for(let i=0,b=g.p.length/3;i<g2.p.length/3;i++)g.vert(g2.p.slice(i*3,i*3+3),g2.n.slice(i*3,i*3+3),g2.c.slice(i*4,i*4+3));const b=g.p.length/3-g2.p.length/3;for(const i of g2.i)g.i.push(i+b);g.m=null}
function eye(f){const g=new Soft(),I=f.iris;g.surf((u,v)=>{const t=v<.55?v/.55*.78:.78+(v-.55)/.45*(PI-.78),p=u*TAU,r=EYE.r*(1+.03*exp(-t*t*7));let c=t<.285?[.02,.018,.02]:t<.62?mul(I,(.55+.75*sm(.285,.55,t))*(1+.16*sin(p*14))*(1+.35*max(0,-sin(p)))):t<.68?mul(I,.3):[.95,.935,.92].map(q=>q*(1-.10*sm(.7,1.4,t)));return[[sin(t)*cos(p)*r,sin(t)*sin(p)*r,cos(t)*r],c]},36,44);return g}
// a glint that stays put while the eye turns under it
function glint(){const g=new Soft();g.ball(.0115,.0125,.0325,.0058,.0066,.0028,[1.6,1.6,1.6],10,8);g.ball(-.010,-.0105,.0332,.0028,.0028,.0018,[1.1,1.1,1.1],8,6);return g}
// the upper lid is half a shell that turns about the eye; its rim carries the lashes
function lid(f,up){const g=new Soft(),r=EYE.r*1.055,c=mul(f.skin,up?[.93,.80,.76]:[1,.86,.82]);g.surf((u,v)=>{const a=v*PI/2*1.0,p=u*TAU;return[[cos(a)*cos(p)*r,sin(a)*r*(up?1:-1),cos(a)*sin(p)*r],c]},32,12);
  const E=[];for(let i=0;i<=20;i++){const a=(i/20*.86+.07)*PI;E.push([cos(a)*r*1.0,0,sin(a)*r*1.0,(up?(f.fem?.0036:.0026):.0014)*sin(i/20*PI)**.4+.0004])}g.cord(E,up?[.07,.045,.04]:mul(c,.8),7,30);
  if(up&&f.fem)for(let i=0;i<4;i++)for(const e of[-1,1]){const a=PI/2-e*(.72+i*.16),L=.011-.0015*abs(i-1.5);g.cord([[cos(a)*r,0,sin(a)*r,.0017],[cos(a)*(r+L*.6),.002,sin(a)*(r+L*.6),.0012],[cos(a)*(r+L),.0065,sin(a)*(r+L),.0002]],[.06,.04,.04],5,6)}return g}

// ---- the body, one piece for each joint
function torso(o,f){const g=new Soft(),c=f.top,w=o.wear==='skirt';
  if(w){g.lathe([[-.03,.118,.104],[.03,.112,.098],[.09,.114,.10,.002],[.19,.138,.122,.012],[.27,.150,.134,.016],[.34,.156,.120,.008],[.40,.142,.097,0],[.445,.092,.076,-.006],[.465,.062,.062,-.012],[.482,.052,.054,-.014]],(a,v,p)=>mul(c,1+.06*sin(a*2)-(abs(p[0])<.0035&&p[2]>0?.22:0)-.18*sm(.40,.36,p[1])*0+.05*sin(p[1]*90)*sm(.2,.05,p[1])),52,56,(p,a,v)=>{const r=.0022*sin(a*13)*sm(.22,.06,p[1]);return[p[0]*(1+r*8),p[1],p[2]*(1+r*8)]});
    g.lathe([[.455,.060,.061,-.012],[.462,.0615,.063,-.013],[.50,.0565,.0585,-.016],[.512,.0565,.0585,-.017],[.513,.05,.052,-.017]],mul(c,.9),30,14);for(let i=0;i<6;i++){const y=.16+i*.048,z=spline([[.16,.121],[.21,.131],[.26,.147],[.31,.139],[.36,.118],[.40,.092]],i/5)[1];g.ball(0,y,z,.0065,.0065,.004,mix(c,[.95,.93,.88],.7),10,8)}
    const k=[.075,.07,.072];g.lathe([[-.045,.122,.108],[-.04,.128,.114],[.0,.124,.110],[.03,.119,.105],[.06,.1185,.105],[.066,.112,.099]],(a,v)=>mul(k,1+.35*sin(v*24)),44,30);return g}
  // coat: open at the neck over a shirt and tie, two rows of cloth for the lapels, a flared skirt with pockets
  const open=y=>.004+.052*sm(.20,.44,y),front=(p)=>p[2]>0&&abs(p[0])<open(p[1])&&p[1]>.20;
  g.lathe([[-.165,.186,.166,-.002],[-.16,.192,.172,-.002],[-.10,.178,.156],[0,.156,.130],[.08,.148,.124,.002],[.18,.160,.130,.006],[.28,.174,.132,.006],[.355,.180,.118,0],[.41,.158,.096,-.006],[.445,.105,.080,-.012],[.462,.072,.070,-.014]],(a,v,p)=>{const X=abs(p[0]),seam=p[2]>0&&p[1]<=.20&&abs(p[0]+.012)<.004?.55:1;return mul(c,seam*(1+.035*sin(p[1]*300+p[0]*300)))},64,70,(p,a,v,q)=>{const X=abs(p[0]),y=p[1];if(p[2]>0){const e=X-open(y);if(y>.2)p[2]+=1?.010*exp(-(e*e)/.0012)*sm(.2,.24,y)*sm(.46,.42,y)*0:0;else p[2]+=(p[0]>-.012?.005:0)*sm(-.17,-.10,y+.0);p[2]+=.004*sin(y*40+X*20)*sm(.12,.0,abs(y-.08))}return p});
  const chest=(x,y)=>{const q=spline([[.18,.130,.160],[.225,.1335,.168],[.27,.133,.174],[.315,.128,.178],[.36,.116,.178],[.405,.096,.160],[.45,.076,.096]],(y-.18)/.27);return q[1]*sqrt(max(.02,1-(x/q[2])**2))+.006*sm(.45,.3,y)};
  g.surf((u,v)=>{const y=.205+v*.262,x=(u*2-1)*min(open(y)+.012,.066-.034*sm(.40,.466,y));return[[x,y,chest(x,y)+.007+.006*sm(.36,.44,y)],mul([.95,.93,.885],1-.06*sin(y*120)**8)]},16,26,{open:1});
  for(const e of[-1,1]){// lapels and collar
    g.surf((u,v)=>{const y=.21+v*.235,x=open(y)-.004+u*(.012+.052*sm(0,.62,v)*(1-.62*sm(.80,.86,v)));const z=chest(x,y)+.013+.004*sin(u*PI);return[[e*x,y,z],mul(c,.80+.12*u)]},8,24,{open:1,flip:0});
    g.cord([[e*.052,.425,.074,.012],[e*.066,.452,.018,.014],[e*.060,.470,-.040,.015],[0,.476,-.084,.015]],mul(c,.84),10,20,.8);
    g.cord([[e*.012,.446,.076,.010],[e*.042,.462,.050,.011],[e*.056,.474,-.01,.011],[e*.03,.482,-.062,.010],[0,.482,-.068,.010]],[.95,.93,.89],9,20,.8);
    g.brick(.075,.040,.012,e*.105,-.045,.106,mul(c,.86),.3,10)}
  // tie, buttons
  {const k=f.tie;g.ball(0,.436,.096,.0145,.0135,.011,k,12,10);g.cord([[0,.444,.092,.008],[0,.40,.119,.012],[0,.30,.151,.018],[0,.215,.150,.013]],v=>mul(k,sin(v*46)>.55?1.5:1),10,26,.35);for(let i=0;i<3;i++)g.ball(-.006,.165-i*.082,[.139,.133,.137][i],.0095,.0095,.0045,mul(c,.45),12,8)}
  return g}
function arm(o,f,part,e){const g=new Soft(),c=f.top,w=o.wear==='skirt',rip=(p,a,y,k)=>1+k*sin(y*70+cos(a)*2.4);
  if(part===0){const S=w?[[.052,.001,.001,0],[.050,.030,.034],[.03,.054,.058],[-.015,.066,.069],[-.075,.058,.060],[-.15,.045,.046],[-ARM[0],.041,.042],[-ARM[0]-.03,.030,.032],[-ARM[0]-.040,.001,.001]]:[[.052,.001,.001],[.047,.030,.034],[.022,.054,.058],[-.03,.062,.064],[-.12,.055,.057],[-ARM[0],.050,.052],[-ARM[0]-.036,.038,.040],[-ARM[0]-.05,.001,.001]];g.lathe(S,(a,v,p)=>mul(c,1+.05*sin(p[1]*80+a)),24,34,(p,a)=>{const k=1+.03*sin(p[1]*85+cos(a)*2.4)*sm(-.10,-.2,p[1])+(w?.035*sin(a*9)*sm(-.03,.03,p[1]):0);return[p[0]*k,p[1],p[2]*k]})}
  else{const L=ARM[1],S=w?[[.044,.001,.001],[.036,.026,.028],[.005,.041,.043],[-.07,.042,.044],[-.135,.046,.048],[-.160,.036,.038],[-.166,.031,.033],[-L,.030,.032],[-L-.002,.024,.026]]:[[.050,.001,.001],[.040,.034,.036],[.005,.050,.052],[-.08,.048,.050],[-.17,.046,.048],[-L+.004,.046,.048],[-L,.045,.047],[-L+.004,.034,.036]];g.lathe(S,(a,v,p)=>mul(c,(p[1]<-.166&&w?.86:1)*(1+.05*sin(p[1]*80+a))),24,40,(p,a)=>{const k=1+.035*sin(p[1]*85+cos(a)*2.4)*sm(-.07,.0,p[1]);return[p[0]*k,p[1],p[2]*k]});
    if(!w){g.lathe([[-L+.01,.034,.036],[-L-.006,.036,.038],[-L-.012,.034,.036],[-L-.012,.02,.02]],[.93,.91,.86],20,8);for(const y of[.03,.05])g.ball(-e*.004,-L+y,-.049,.005,.005,.004,mul(c,.45),8,6)}else g.ball(0,-L+.018,-.034,.005,.005,.004,[.9,.88,.84],8,6);
    g.lathe([[-L+.012,.021,.024],[-L-.02,.019,.022],[-L-.045,.020,.024]],mul(f.skin,.95),16,8)}return g}
// a hand hanging from the wrist, thumb to the front; shut: closed round a handle
function hand(f,e,shut){const g=new Soft(),y=-ARM[1]-.028,s=f.fem?.9:1.04,k=d=>mul(f.skin,[1,.95+.05*d[1],.93+.05*d[1]]);g.ball(0,y-.030*s,.002,.0185*s,.042*s,.034*s,k,18,14);
  for(let i=0;i<4;i++){const z=(.0255-.017*i)*s,L=[.92,1.04,.98,.80][i]*s,P=shut?[[0,-.052,z,.0098],[-e*.004,-.074,z,.0098],[-e*.022,-.084,z,.0095],[-e*.036,-.070,z,.0088],[-e*.034,-.058,z,.0070]]:[[0,-.052,z,.0100],[-e*.002,-.078*L,z+.001,.0095],[-e*.009,-.100*L,z+.002,.0088],[-e*.019,-.118*L,z+.002,.0074]];g.cord(P.map(p=>[p[0]*s,y+p[1]*s,p[2],p[3]*s]),v=>mul(f.skin,[1,1-.10*v,1-.12*v]),10,16)}
  const T=shut?[[-e*.004,-.014,.026,.012],[-e*.018,-.040,.036,.0115],[-e*.034,-.062,.022,.0095]]:[[-e*.002,-.012,.024,.0125],[-e*.012,-.036,.041,.0115],[-e*.018,-.062,.047,.0088]];g.cord(T.map(p=>[p[0]*s,y+p[1]*s,p[2]*s,p[3]*s]),v=>mul(f.skin,[1,1-.08*v,1-.1*v]),10,14);return g}
function leg(o,f,part){const g=new Soft(),w=o.wear==='skirt',c=w?[.16,.14,.15]:f.low;
  if(part===0)g.lathe([[.07,.001,.001],[.062,.05,.055],[.02,.080,.084],[-.10,.080,.084],[-.24,.072,.076],[-LEG[0],.064,.068],[-LEG[0]-.045,.05,.054],[-LEG[0]-.062,.001,.001]].map(q=>w?[q[0],q[1]*.72,q[2]*.72]:q),(a,v,p)=>mul(c,1+.04*sin(p[1]*60+a)),26,34);
  else{const L=LEG[1];if(w&&f.kid)/* a child's hem ends below the knee: stockings up to just inside it, as the knee itself would come through the cloth */g.lathe([[-.064,.001,.001],[-.068,.044,.049,-.004],[-.09,.046,.052,-.005],[-.14,.046,.053,-.007],[-.232,.040,.045,-.005],[-.236,.043,.048,-.005],[-.28,.041,.045,-.004],[-L+.06,.035,.040],[-L,.034,.040]],(a,v,p)=>p[1]<-.234?[.12,.09,.075]:mul([.27,.24,.24],1+.05*sin(a*22)),26,44);else if(w)g.lathe([[-.232,.001,.001],[-.235,.038,.042,-.004],[-.28,.040,.044,-.004],[-L+.06,.035,.040],[-L,.034,.040]],(a,v,p)=>p[1]<-.12?[.12,.09,.075]:c,22,30);else{g.lathe([[.062,.001,.001],[.05,.046,.05],[0,.064,.068],[-.14,.060,.066,-.003],[-L+.09,.060,.066,-.002],[-L+.055,.063,.071],[-L+.012,.064,.073,.002],[-L+.008,.055,.062,.002],[-L+.05,.04,.05]],(a,v,p)=>mul(c,(p[1]<-L+.052?.88:1)*(abs(cos(a))<.06&&p[1]>-L?1.12:1)*(1+.04*sin(p[1]*60+a))),28,48,(p,a)=>{const k=1+.035*sin(p[1]*62+sin(a)*2)*sm(-.18,-.32,p[1])+.03*sin(p[1]*80+a)*sm(-.08,.02,p[1]);return[p[0]*k,p[1],p[2]*k]});}}return g}
// a round-toed shoe or a laced boot; the ankle is at 0, the sole ANK below
function shoe(o,f,e){const g=new Soft(),w=o.wear==='skirt',c=w?[.13,.095,.08]:[.17,.10,.065],s=w?.90:1,K=ANK;
  g.surf((u,v)=>{const z=-.066+v*.232,t=v,wd=(.034+.016*sm(.35,.72,t))*sqrt(max(0,1-abs((t-.5)*2)**5)),hi=(.066-.026*sm(.28,.62,t)+.008*G(t-.84,.12,0,1))*sqrt(max(0,1-max(0,(t-.5)*2)**7))*sqrt(max(0,1-max(0,(.5-t)*2)**10)),a=u*TAU,q=v=>Math.sign(v)*abs(v)**.8;return[[q(cos(a))*wd*s+e*.004*sin(t*PI),-K+.014+hi*(.5+.5*q(sin(a))),z*s],mul(c,(1+.25*G(t-.86,.1,0,1))*(abs(t-.70)<.012&&sin(a)>0?.6:1))]},28,40);
  g.surf((u,v)=>{const a=u*TAU,z=sin(a),t=.5+z*.5,wd=(.038+.016*sm(.35,.72,t))*abs(cos(a))**.72,R=v<.2?v/.2:v>.8?(1-v)/.2:1;return[[Math.sign(cos(a))*wd*s*R+e*.004*sin(t*PI),-K+(v<.5?.016:0)+(t<.36&&v>=.5?0:0),(.05+z*.119)*s*(R*.5+.5)+(1-R)*.0],[.075,.055,.045]]},36,10);g.brick(.062*s,.024,.062*s,0,-K+.008,-.036*s,[.07,.05,.04],.35,8);
  g.lathe([[-.02,.036,.05,.0],[.02,.036,.044,-.004],[.075,.041,.045,-.006],[.078,.036,.04,-.006]].map(q=>w?q:[q[0]*.55,q[1],q[2],q[3]]),c,20,14);
  for(let i=0;i<(w?6:3);i++){const y=w?.058-i*.018:.0-i*.012,z=w?.041+max(0,i-3)*.016:.046+i*.014;g.cord([[-.013,y,z-.003,.0022],[0,y+.003,z+.003,.0022],[.013,y,z-.003,.0022]],mul(c,2.1),5,6)}return g}
function skirt(o,f){const g=new Soft(),c=f.low,L=HIP-(o.size==='child'?.36:.155);for(const s of[1,.955])g.lathe([[.045,.116,.102],[.0,.140,.126],[-.09,.178,.168],[-.25,.212,.208],[-.42,.248,.248],[-L+.012,.286,.288],[-L,.288,.290]],(a,v,p)=>mul(c,(s<1?.4:1)*(1+.13*sin(a*9+.6*sin(a*3))*sm(.12,.7,v)+.03*sin(p[1]*240)*0-(abs(p[1]+L-.03)<.0028?.2:0))),90,30,(p,a,v)=>{const k=s*(1+.055*sin(a*9+.6*sin(a*3))*sm(.12,.9,v));return[p[0]*k,p[1],p[2]*k]});return g}
function pelvis(o,f){const g=new Soft();g.lathe([[.08,.11,.09],[.02,.134,.108],[-.05,.138,.112],[-.10,.110,.100],[-.13,.05,.06],[-.132,.001,.001]],f.low,28,20);return g}
// what the hand carries, hung from the grip
function prop(k){const g=new Soft();if(k==='case'){const l=hex('#8a5a34'),d=hex('#5a3820'),b=hex('#c9a55a');g.brick(.135,.30,.46,0,-.215,0,D=>mul(l,(1+.08*D[1])*(1+.05*sin(D[2]*40)*sin(D[1]*31))),.16,26);for(const z of[-.125,.125]){g.brick(.146,.311,.034,0,-.215,z,d,.14,14);g.brick(.012,.030,.030,.075,-.13,z,b,.3,8);g.brick(.012,.030,.030,-.075,-.13,z,b,.3,8)}g.brick(.139,.010,.464,0,-.135,0,mul(l,.6),.2,14);for(const e of[-1,1])for(const u of[-1,1])g.ball(0,-.215+u*.128,e*.208,.071,.030,.030,d,14,10);g.cord([[0,-.068,-.07,.008],[0,-.018,-.062,.010],[0,-.002,-.03,.0115],[0,-.002,.03,.0115],[0,-.018,.062,.010],[0,-.068,.07,.008]],d,10,30)}
  else if(k==='basket'){const b=hex('#c49a60'),W=(a,y)=>1+.030*sin(a*18)*sin(y*150);g.lathe([[-.40,.001,.001],[-.40,.10,.135],[-.392,.118,.152],[-.32,.134,.172],[-.24,.150,.192],[-.225,.155,.198],[-.23,.142,.184],[-.32,.122,.158],[-.36,.001,.001]],(a,v,p)=>mul(b,(v>.72?.55:1)*(.86+.30*sin(a*18)*sin(p[1]*150))),84,72,(p,a,v)=>{const w=v>.12&&v<.62?W(a,p[1]):1;return[p[0]*w,p[1],p[2]*w]});g.cord(Array.from({length:41},(_,i)=>{const a=i/40*TAU;return[cos(a)*.152,-.226+.002*sin(a*26),sin(a)*.195,.0105+.0015*sin(a*26)]}),(v)=>mul(b,.92+.2*sin(v*170)),8,130);for(const s of[-1,1])g.cord(Array.from({length:15},(_,i)=>{const t=i/14*PI;return[.006*s*cos(t*12),-.235+.233*sin(t)**.75,-cos(t)*.185+.0*s,.0085]}),v=>mul(b,.9+.18*sin(v*70)),8,50)}return g}

const film={on:true,q:typeof MEM!=='undefined'&&MEM.lite?.6:1,Soft,tris:0};
film.look=o=>{const kid=o.size==='child',fem=o.wear==='skirt';return{fem,kid,skin:mul(hex(o.skin),[1.04,1.0,.98]).map(v=>min(1,v)),hair:hex(o.hair),felt:hex(o.hat==='cloche'||o.hat!=='none'?o.felt:'#000000'),top:hex(o.top),low:hex(o.low),brim:/wide|boater|fedora|flowers|cap/.test(o.hat),stub:!fem&&!kid&&o.face!=='beard',iris:hex({'#1d1713':'#5a3418','#3d281b':'#7a4a22','#6d4526':'#6b7a3a','#a06a35':'#4f86a0','#c9a25a':'#4a84b8','#9a4524':'#4c8a62','#a9a49b':'#6a8aa0'}[o.hair]||'#7a4a22'),tie:hex(o.top==='#6e2f33'?'#2e3645':'#7a2f34')}};
film.mats=(sc,hide,p='film')=>{const mat=(nm,sp,pw,rim,fill)=>{const m=new BABYLON.StandardMaterial(nm,sc);m.backFaceCulling=false;m.specularColor=new BABYLON.Color3(sp,sp,sp);m.specularPower=pw;m.emissiveColor=new BABYLON.Color3(1,1,1);const e=m.emissiveFresnelParameters=new BABYLON.FresnelParameters();e.bias=.12;e.power=2.6;e.leftColor=new BABYLON.Color3(...rim);e.rightColor=new BABYLON.Color3(...(fill||[0,0,0]));m.maxSimultaneousLights=hide.maxSimultaneousLights||4;return m},M={cloth:mat(p+'_cloth',.035,12,[.13,.12,.12],[.02,.018,.018]),skin:mat(p+'_skin',.10,26,[.24,.14,.11],[.115,.07,.055]),shine:mat(p+'_shine',.38,48,[.08,.08,.08]),eye:mat(p+'_eye',.55,120,[0,0,0])};return M};
// build the pieces for a look, in the scene of the landscape or of the studio
film.make=(sc,hide,o)=>{Soft.q=film.q;const f=film.look(o),K={};let n=0;const M=film.mats(sc,hide);
  const add=(k,g,m)=>{n+=g.i.length/3;const c=K[k]=new Crowd({sc,hide},'film_'+k,g,2,M[m]);c.m.receiveShadows=false};
  add('head',head(o,f),'skin');add('eye',eye(f),'eye');add('browR',brow(f,1),'skin');add('browL',brow(f,-1),'skin');f.z=chart(f);add('mouth',mouth(f,f.z,{}),'eye');add('glint',glint(),'eye');add('lidU',lid(f,1),'skin');add('lidL',lid(f,0),'skin');add('torso',torso(o,f),'cloth');if(f.fem)add('skirt',skirt(o,f),'cloth');else add('pelvis',pelvis(o,f),'cloth');
  for(const[e,s]of[[1,'R'],[-1,'L']]){add('arm'+s,arm(o,f,0,e),'cloth');add('fore'+s,arm(o,f,1,e),'cloth');add('hand'+s,hand(f,e,e<0&&o.hold!=='none'),'skin');add('shoe'+s,shoe(o,f,e),'shine')}
  if(!f.fem)add('thigh',leg(o,f,0),'cloth');add('shin',leg(o,f,1),'cloth');if(o.hold!=='none')add('prop',prop(o.hold),o.hold==='case'?'shine':'cloth');
  // a soft shadow where the figure meets the ground
  {const s=new BABYLON.StandardMaterial('film_shade',sc),N=64,D=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const r=hypot(i%N-31.5,(i/N|0)-31.5)/31.5;D[i*4+3]=255*max(0,1-r)**1.7}const t=BABYLON.RawTexture.CreateRGBATexture(D,N,N,sc,false,false,2);t.hasAlpha=true;s.diffuseTexture=t;s.useAlphaFromDiffuseTexture=true;s.disableLighting=true;s.alpha=.62;s.zOffset=-2;s.backFaceCulling=false;s.disableDepthWrite=true;const m=BABYLON.MeshBuilder.CreateGround('film_shadow',{width:1,height:1},sc);m.material=s;m.alphaIndex=1.5;m.isPickable=false;m.setEnabled(false);K.shadow={m,set(x,y,z,ry,a,b){m.position.set(x,y,z);m.rotation.y=ry;m.scaling.set(a,1,b);this.n=1},flush(){m.setEnabled(!!this.n);this.n=0}}}
  film.tris=n;return{K,f,M,free(){for(const k in K)K[k].m.dispose(k==='shadow',k==='shadow');for(const k in M)M[k].dispose()}}};

// ---- moving. One turn of p.fp is two steps; q=0 is the heel of that foot coming down
const foot=(q,S,duty)=>{const lift=.72,rock=(z,a)=>{// the ankle when the foot tips by a about its heel (a<0) or its ball (a>0), with the flat ankle at z
    const c=cos(a),s=sin(a),P=a>0?.105:-.05,dz=-P,dy=ANK;return[z+P+dz*c+dy*s,dy*c-dz*s,a]};
  if(q<duty){const u=q/duty,z=S*(.5-u)+.02,a=u<.18?-.30*(1-u/.18):u>.52?lift*((u-.52)/.48)**1.7:0;return rock(z,a)}
  const A=rock(S*-.5+.02,lift),B=rock(S*.5+.02,-.30),u=(q-duty)/(1-duty),k=u*u*(3-2*u);return[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k+.075*sin(u*PI)**1.3,lift*(1-u)**1.3*(1+u)-.30*u**2]};
// A feeling is a set of the face and of the body. bi, bo: inner and outer end of the brows; lu, ll: lids; mc, mo, mw: mouth; hp, ln: head and back bent forward;
// su: shoulders up; ar: a hand to the breast; tr: trembling; gx, gy: where the eyes go; pace: how briskly it walks; bob: spring in the step
const ZERO={bi:0,bo:0,lu:0,ll:0,mc:.5,mo:0,mw:1,hp:0,ln:0,su:0,ar:0,tr:0,gy:0,pace:1,bob:1,sway:1,roll:0};
film.moods={calm:{},happy:{bi:.005,bo:.007,lu:.04,ll:.40,mc:1.5,mo:.50,mw:1.16,hp:-.08,ln:-.04,su:.006,bob:1.7,sway:1.35,pace:1.08,roll:.06},
  worried:{bi:.0125,bo:-.006,lu:-.06,ll:.10,mc:-.75,mw:.82,hp:.07,ln:.05,su:.018,ar:.9,pace:.9,bob:.7,sway:.5,roll:.05},
  afraid:{bi:.0195,bo:.006,lu:-.34,ll:-.18,mc:-.9,mo:.62,mw:.84,hp:-.05,ln:-.13,su:.034,ar:1,tr:1,pace:1.2,bob:.6,sway:.3},
  sad:{bi:.0145,bo:-.0115,lu:.44,ll:.10,mc:-1.45,mw:.88,hp:.34,ln:.17,su:-.016,gy:.24,pace:.62,bob:.45,sway:.35,roll:.05},
  determined:{bi:-.0115,bo:.006,lu:.20,ll:.26,mc:-.35,mw:.92,hp:.07,ln:.07,su:.004,pace:1.15,bob:1.1,sway:1.3}};
film.mood='calm';
film.draw=(o3,p,t)=>{const{K,f}=o3,kid=f.kid,sc=p.sc,cad=(f.fem?6.4:5.15);
  const X=p.em??={...ZERO,...film.moods[p.mood||film.mood]},Mo={...ZERO,...film.moods[p.mood||film.mood]};{const k=1-exp(-clamp(t-(p.tl??t),0,.1)*5.5);for(const n in X)X[n]+=(Mo[n]-X[n])*k}
  {const c=X.mc,m=max(0,X.mo+X.tr*.07*sin(t*13)),w=X.mw,b=o3.mo;if(!b||abs(b[0]-c)+abs(b[1]-m)*2+abs(b[2]-w)>.012){o3.mo=[c,m,w];const g=mouth(f,f.z,{c,m,w}),q=K.mouth.m;q.updateVerticesData('position',new Float32Array(g.p));q.updateVerticesData('normal',new Float32Array(g.n));q.updateVerticesData('color',new Float32Array(g.c))}}
  const tr=X.tr*.006*sin(t*47)*sin(t*31);
  // steps follow the ground really covered, so the feet do not slide
  if(p.lx0==null){p.lx0=p.x;p.lz0=p.z;p.fp=0;p.go=0;p.tl=t}const dt=clamp(t-p.tl,0,.1);p.tl=t;let d=hypot(p.x-p.lx0,p.z-p.lz0);p.lx0=p.x;p.lz0=p.z;if(p.mill)d=p.mill*dt;if(d>.6)d=0;const sp=dt>0?d/dt:0;p.fp+=d*cad/sc/clamp(sqrt(X.pace),.8,1.1);p.go+=((sp>.25?1:0)-p.go)*min(1,dt*(sp>.25?6:7));const go=p.go,ph=p.fp/TAU,duty=.57,S=TAU/cad*duty;
  const R=ph%1,sw=sin(p.fp),cw=cos(p.fp),idle=1-go,br=sin(t*1.5),sh=sin(t*.31)>0?1:-1;p.sh=(p.sh??1)+(sh-(p.sh??1))*min(1,dt*1.6);
  const hipY=(HIP-.006-go*(.030-.020*X.bob*cos(4*PI*(R-.29)))-idle*.012)*sc,roll=go*.055*sin(TAU*(R)+.35)*(f.fem?1.35:1)*X.sway+idle*.05*p.sh,yaw=go*.11*cw;
  const base=fr(p.x,p.y,p.z,p.ry,sc),F=limb(base,go*.014*sin(TAU*R)+idle*.022*p.sh,hipY/sc,0,go*.03,roll,yaw);
  const B=limb(F,tr,.02,0,go*.035-idle*.015+.008*br*(1+X.tr*2)+X.ln,-roll*1.5,-yaw*2.1+(p.tw||0)),lk=p.look||0,w=p.w||0;K.torso.add(B);
  // the head keeps level, and tips a little as people do when they are pleased
  const H=limb(B,tr,.488+X.su*-.2,-.010+max(0,X.hp)*.03,X.hp-X.ln*.8-go*.05+.02*sin(t*.7)-.02-go*.018*cos(4*PI*(R-.2)),roll*.4+.05*sin(t*.43+1)+w*.09+X.roll,yaw*1.1+lk),hk=kid?1.42:1.2,h=H.map((v,i)=>i<9?v*hk:v);K.head.add(h);
  // eyes: small quick moves, and a blink every few seconds
  if(p.nb==null||t>p.nb+.2||t<p.nb-9)p.nb=t+1.4+3.4*hash(t*10|0,5);const bk=t>p.nb?sin(clamp((t-p.nb)/.17,0,1)*PI):0;if(p.ns==null||t>p.ns||t<p.ns-9){p.ns=t+.9+2.4*hash(t*10|0,9);p.ex=(hash(t*10|0,2)-.5)*.42;p.ey=(hash(t*10|0,4)-.5)*.16}p.ax=(p.ax||0)+((p.ex)-(p.ax||0))*min(1,dt*22);p.ay=(p.ay||0)+(p.ey-(p.ay||0))*min(1,dt*22);
  const zE=film.zE??=over(EYE.x,EYE.y,{fem:1})-EYE.r*.60,big=f.fem||kid?1.06:.97;for(const e of[-1,1]){const E=limb(h,e*EYE.x,Y0+EYE.y,zE,0,0,e*.10).map((v,i)=>i<9?v*big:v);K.eye.add(limb(E,0,0,0,p.ay-.02+X.gy,0,p.ax-e*.07));K.glint.add(E);K.lidU.add(limb(E,0,0,0,-.62+X.lu+bk*(1.02-X.lu)+p.ay*.5+w*.06,e*(X.bi-X.bo)*-7));K.lidL.add(limb(E,0,0,0,.60-X.ll-w*.10-bk*.12))}
  for(const e of[-1,1])K[e>0?'browR':'browL'].add(limb(h,e*(BROW-(X.bi<0?-.003:0)),Y0+(X.bi+X.bo)/2+w*.003-bk*.002,.012*max(0,-X.bi/.0115)+.002,0,e*(X.bo-X.bi)/.062));K.mouth.add(h);
  if(K.skirt){const s=limb(F,0,0,0,go*.03+.05*go*sw*0,-roll*.7+go*.03*sin(TAU*R+1),yaw*.5),k=1+go*.17*abs(cw);K.skirt.add(s.map((v,i)=>i>5&&i<9?v*k:v))}else K.pelvis.add(F);
  for(const e of[-1,1]){const q=((ph+(e>0?0:.5))%1+1)%1,W=foot(q,S,duty),rest=e===Math.sign(p.sh)?[-.012,ANK,0]:[.045,ANK+.0,0],az=W[0]*go+rest[0]*idle,ay=(W[1]*go+rest[1]*idle),pt=W[2]*go,x=e*(f.fem?.062:.078),turn=e*(.10+.16*idle);
    // where the hip joint is, then two bones down to the ankle
    const J=limb(F,x,-.03,0),dx=(J[9]-p.x),dz=(J[11]-p.z),sy=sin(p.ry),cy=cos(p.ry),jz=(dx*sy+dz*cy)/sc,jx=(dx*cy-dz*sy)/sc,jy=(J[10]-p.y)/sc,ax=e*((f.fem?.055:.075)+idle*.022)-jx,D0=hypot(az-jz,jy-ay),L1=LEG[0],L2=LEG[1],D=min(D0,L1+L2-.002),al=acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),kn=PI-acos(clamp((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1)),a=atan2(-(az-jz),jy-ay)-al;
    const U=limb(fr(J[9],J[10],J[11],p.ry,sc),0,0,0,a,atan2(ax,jy-ay),turn*.35);K.thigh?.add(U);const V=limb(U,0,-L1,0,kn);/* under a child's skirt the lower leg points at the hip: a bent knee would come through the cloth */K.shin.add(kid&&f.fem?limb(limb(fr(J[9],J[10],J[11],p.ry,sc),0,0,0,a+al,atan2(ax,jy-ay),turn*.35),0,L2-D,0):V);const A=limb(V,0,-L2,0,pt-a-kn,-atan2(ax,jy-ay)*.8,turn*.65);K[e>0?'shoeR':'shoeL'].add(A)}
  for(const e of[-1,1]){const q=TAU*(ph+(e>0?0:.5)),c=cos(q-.25),carry=e<0&&K.prop,s=e>0?'R':'L';let a=go*(.10+c*(f.fem?.40:.48))*(carry?.28:1)+idle*(.03+.02*sin(t*1.1+e)),r=e*(carry?.13:f.fem?.115:.12)+e*.012*br*idle,b=-(.24+go*(.16+.26*max(0,-c)))*(carry?.35:1)-(idle*.10)*(carry?0:1),tw=e*-.25;
    if(carry&&K.skirt){r=-.27;b=-.12}if(e>0&&w>.01){a=a*(1-w)-.30*w;r=r*(1-w)+1.25*w;b=b*(1-w)-0*w;tw*=1-w}
    if(e>0&&X.ar>.01&&w<.5){const k=X.ar*(1-w);a=a*(1-k)-.42*k;r=r*(1-k)-.02*k;b=b*(1-k)-2.02*k;tw=tw*(1-k)-.78*k}
    const U=limb(B,e*(f.fem?.134:.158),.375+X.su,-.006,a,r,tw),wv=e>0&&w>.01?w:0,E=limb(U,0,-ARM[0],0,b,wv*(1.55+.30*sin(t*9)));K['arm'+s].add(U);K['fore'+s].add(E);
    const hh=limb(E,0,-ARM[1],0,0,wv*.22*sin(t*9-.6),wv*1.4+(carry?0:0));K['hand'+s].add(limb(hh,0,ARM[1],0));
    if(carry){const g=limb(hh,e*.0+.018,-.100,0),k=sc*(kid?.9:1),y0=p.y;const P=fr(g[9],g[10],g[11],p.ry,k),sway=go*.09*sin(q-1.1);let Q=limb(P,0,.002,0,sway,-(p.sh*.0));const low=k*(p.hold==='case'?.372:.405);if(Q[10]-low<y0+.03)Q[10]=y0+.03+low;K.prop.add(Q)}}
  K.shadow.set(p.x,p.y+.013,p.z,p.ry,(f.fem?1.0:.86)*sc,(.86+go*.18)*sc);
  const lit=film.lit??1;for(const k of['cloth','skin','shine'])o3.M[k].emissiveColor.set(lit,lit,lit);
  for(const k in K)if(o3.now)K[k].flush()};
film.lib={skull,skinAt,over,head,hairdo,hat,brow,chart,mouth,spline,streak,mul,sm,G,EYE,Y0,BROW,ZERO};
return film})();

// ---- taking the place of the plain figure
if(typeof You!=='undefined'){const Y=You.prototype,o={into:Y.into,open:Y.open,show:Y.show};
  const key=l=>JSON.stringify(l);
  Y.into=function(F,sc,hide){o.into.call(this,F,sc,hide);if(!FILM.on){F.film?.free();F.film=null;return}const k=key(this.look);if(F.film&&F.film.key===k)return;F.film?.free();F.film=FILM.make(sc,hide,this.look);F.film.key=k;F.film.now=1};
  You.draw=(F,p,t)=>{if(!FILM.on||!F.film)return F.draw(p,t,false);const s=typeof SKY!=='undefined'&&!F.studio?clamp(SKY.out??1,0,1):1;FILM.lit=.15+.85*s;FILM.draw(F.film,p,t);F.filmN=3};
  // pieces not drawn this frame are put away
  const up=Folk.prototype.update;Folk.prototype.update=function(...a){if(this.film&&this.filmN>0&&--this.filmN===0)for(const k in this.film.K)this.film.K[k].flush();return up.apply(this,a)};
}
