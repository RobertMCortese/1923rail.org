// The ways on foot round a stop: which ground can be walked, how to get from the platform to the streets, shop doors, front doors and the
// station itself, and back. Worked out a little at a time while the train is still on its way, so that people come from somewhere and go somewhere.
'use strict';
class Ways{
  // round x,z in landscape w, as far as R metres; q is the depot there, if any
  constructor(w,x,z,q,R=MEM.lite?92:118){this.w=w;this.x=x;this.z=z;this.q=q;this.c=2;this.r=R/2|0;const n=this.n=this.r*2+1,N=n*n;
    this.M=new Float32Array(N);this.D=new Float64Array(N).fill(1e9);this.F=new Int32Array(N).fill(-1);this.Y=new Float32Array(N);this.H=[];this.out=null;this.goal=new Map();
    if(q){const p=w.line.at(q.s);this.dp=p;this.dk=q.side;this.dl=w.part.electric?0:w.part.small.includes(q.name)?BARE.has(q.name)?0:4.4:q.name==='Los Gatos'?14.5:10}
    let b=null;for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){const k=(this.r+j)*n+this.r+i,d=Math.hypot(i,j);if((!b||d<b[0])&&this.cost(k)<50)b=[d,k]}if(b){this.root=b[1];this.D[b[1]]=0;this.push(0,b[1])}else this.finish()}
  px(k){return this.x+(k%this.n-this.r)*this.c}
  pz(k){return this.z+((k/this.n|0)-this.r)*this.c}
  cell(x,z){const i=Math.round((x-this.x)/this.c)+this.r,j=Math.round((z-this.z)/this.c)+this.r;return i<0||j<0||i>=this.n||j>=this.n?-1:j*this.n+i}
  // how hard a spot is to walk: 1 along a road's edge, a pavement or a platform, more in the roadway and over open ground, 99 where nobody can go
  cost(k){if(this.M[k])return this.M[k];const w=this.w,x=this.px(k),z=this.pz(k);let m=99;
    if(x>31&&z>31&&x<w.X1-31&&z<w.Z1-31&&w.life.folk.room(x,z,.45,2.7)){m=0;let pl=0;if(this.dl){const p=this.dp,dx=x-p.x,dz=z-p.z,al=Math.abs(dx*p.tx+dz*p.tz),la=(dx*p.tz-dz*p.tx)*this.dk,sm=this.dl<5;if(al<this.dl&&la>(sm?5:5.7)&&la<(sm?9:12.8))m=99;else if(al<34&&la>2&&la<5.7)pl=1}
      if(!m){const rd=w.s2(w.rd,x,z),pa=w.pavedAt(x,z),pv=pa>-1e8;m=pl?1:rd<-1.1?1.7:rd<1.8?1:pv?(w.s2(w.td,x,z)<5.5?1.8:1):3.2;this.Y[k]=Math.max(w.h(x,z),pa)}}
    return this.M[k]=m}
  push(d,k){const H=this.H;let i=H.length;H.push(null);while(i){const p=i-1>>1;if(H[p][0]<=d)break;H[i]=H[p];i=p}H[i]=[d,k]}
  pop(){const H=this.H,t=H[0],e=H.pop(),n=H.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=e[0])break;H[i]=H[c];i=c}H[i]=e}return t}
  get ready(){return!!this.out}
  // a slice of the work, ms thousandths of a second long
  step(ms=1){if(this.out)return true;const t=performance.now(),n=this.n,D=this.D;for(let u=0;this.H.length;u++){if((u&3)===3&&performance.now()-t>ms)return false;const[d,k]=this.pop();if(d>D[k])continue;const i=k%n,j=k/n|0;
      for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b||i+a<0||j+b<0||i+a>=n||j+b>=n)continue;const o=k+b*n+a,m=this.cost(o);if(m>50||a&&b&&(this.cost(k+a)>50||this.cost(k+b*n)>50))continue;const l=(a&&b?1.414:1)*this.c;if(Math.abs(this.Y[o]-this.Y[k])>l*.5)continue;const e=d+l*(m+this.M[k])/2;if(e<D[o]){D[o]=e;this.F[o]=k;this.push(e,o)}}}
    this.finish();return true}
  // where people can come from and go to: doors, and the far ends of the streets
  finish(){const w=this.w,T=w.town_,O=[],near=(x,z,r=2)=>{let b=null;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=this.cell(x+i*this.c,z+j*this.c);if(k<0||this.D[k]>1e8)continue;const d=Math.hypot(this.px(k)-x,this.pz(k)-z);if(!b||d<b[0])b=[d,k]}return b?.[1]};
    const door=(kind,...legs)=>{const k=near(...legs[0]);if(k!=null&&this.D[k]<150)O.push({k,kind,legs,door:1})};
    const by=(x,z)=>Math.abs(x-this.x)<this.r*this.c&&Math.abs(z-this.z)<this.r*this.c;
    if(this.dl>5&&!Ways.OWN.has(this.q.name)){const p=this.dp,at=(u,l)=>[p.x+p.tz*l*this.dk+p.tx*u,p.z-p.tx*l*this.dk+p.tz*u];for(const u of[-5.1,5.1])door('station',at(u,4.8),at(u,5.7),at(u,7.3))}
    for(const h of T.shops||[]){if(h.back||!by(h.x,h.z))continue;const c=Math.cos(h.ry),s=Math.sin(h.ry),at=(u,o)=>[h.x+c*u+s*o,h.z-s*u+c*o];door('shop',at(0,8.4),at(0,7.2),at(0,5.4))}
    for(const h of T.list||[]){if(!h.r||!by(h.x,h.z))continue;const K=h.v>2?T.K?.[h.v-3]:null,f=K?K.front:[5,7.3,9][h.v],u=K?K.door:0,r=h.r;if(f==null)continue;const F0=Math.min(f+9,Math.max(f+1.2,r.d!=null&&r.p?Math.hypot(h.x-r.p[0],h.z-r.p[1])-r.r.W/2-(r.r.k==='street'?3.3:1.5):f+3));door('home',h.at(u,F0+1.4),h.at(u,F0-.4),h.at(u,f+.3),h.at(u,f-1.4))}
    // the streets, as far as they were followed: the outermost spots in each direction, on a road before open ground
    const S=Array(24);for(let k=0;k<this.D.length;k++){if(this.D[k]>1e8)continue;const dx=this.px(k)-this.x,dz=this.pz(k)-this.z,d=Math.hypot(dx,dz);if(d<34)continue;const a=(Math.atan2(dz,dx)/6.2832*24+24|0)%24,v=Math.min(d,this.r*2-6)-(this.M[k]>2?45:0)-this.D[k]*.12;if(!S[a]||v>S[a][0])S[a]=[v,k]}
    const best=Math.max(...S.filter(Boolean).map(q=>q[0]),-1e9);for(const q of S)if(q&&q[0]>best-38)O.push({k:q[1],kind:'street',legs:[]});this.out=O;this.H=[]}
  // straight from one spot to another: the effort, or none if something stands between
  line(x,z,X,Z){const d=Math.hypot(X-x,Z-z),n=Math.max(1,Math.ceil(d/1.2));let s=0;for(let i=0;i<=n;i++){const k=this.cell(x+(X-x)*i/n,z+(Z-z)*i/n);if(k<0||this.D[k]>1e8)return 1e9;s+=this.M[k]}return s/(n+1)*d}
  // from x,z by the platform out to one of the ends, corners cut where the ground allows
  route(x,z,o){const C=[];for(let k=o.k;k>=0;k=this.F[k])C.push([this.px(k),this.pz(k),this.D[k]]);C.reverse();if(!C.length)return null;
    // join the way where it comes nearest, not always at the middle of the platform
    const P=[];let i=0,b=1e9;for(let j=0;j<Math.min(C.length,45);j++){const e=this.line(x,z,C[j][0],C[j][1]),v=(e>1e8?Math.hypot(C[j][0]-x,C[j][1]-z)*6+12:e)-C[j][2];if(v<b-.01){b=v;i=j}}
    P.push([C[i][0],C[i][1]]);while(i<C.length-1){let j=i+1;for(let t=Math.min(C.length-1,i+16);t>j;t--)if(this.line(C[i][0],C[i][1],C[t][0],C[t][1])<=(C[t][2]-C[i][2])*1.04+.3){j=t;break}P.push([C[j][0],C[j][1]]);i=j}
    P.push(...o.legs);return P}
  // one of the ends by chance; ok(x,z) can rule some out
  pick(R,ok,pd=.5){const D=[],S=[];for(const o of this.out||[]){if(ok&&!ok(o))continue;(o.door?D:S).push(o)}const A=D.length&&(R()<pd||!S.length)?D:S;if(!A.length)return null;if(A===S)return A[R()*A.length|0];
    if(R()<.4){const st=D.filter(o=>o.kind==='station');if(st.length)return st[R()*st.length|0]}return D.sort((a,b)=>this.D[a.k]-this.D[b.k])[(R()*R()*D.length)|0]}
}
Ways.OWN=new Set(['San Francisco','San Carlos','Burlingame','Palo Alto']);
