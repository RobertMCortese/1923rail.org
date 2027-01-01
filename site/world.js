// The landscape and everything beside the track. Units are metres: x east, y up, z north.
'use strict';
const V=(x,y,z)=>new BABYLON.Vector3(x,y,z);
const HEX=new Map(),hex=h=>{let c=HEX.get(h);if(!c){const n=parseInt(h.slice(1,7),16);HEX.set(h,c=[(n>>16)/255,(n>>8&255)/255,(n&255)/255])}return[c[0],c[1],c[2]]};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function noise(x,y){const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v}

// Collects coloured shapes into one mesh.
class Geo{
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.m=null}
  at(x,y,z,rx=0,ry=0,rz=0){this.m=BABYLON.Matrix.RotationYawPitchRoll(ry,rx,rz).multiply(BABYLON.Matrix.Translation(x,y,z));return this}
  home(){this.m=null;return this}
  vert(p,n,c){
    if(this.m){const a=BABYLON.Vector3.TransformCoordinates(V(...p),this.m),b=BABYLON.Vector3.TransformNormal(V(...n),this.m);p=[a.x,a.y,a.z];n=[b.x,b.y,b.z]}
    this.p.push(...p);this.n.push(...n);this.c.push(c[0],c[1],c[2],1);return this.p.length/3-1}
  face(pts,c,out){
    const [a,b,d]=pts,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;
    const f=out&&(n[0]*out[0]+n[1]*out[1]+n[2]*out[2])<0?-1:1;n=n.map(q=>q/l*f);
    const k=pts.map((p,i)=>this.vert(p,n,Array.isArray(c[0])?c[i]:c));
    for(let i=2;i<k.length;i++)this.i.push(k[0],k[i-1],k[i]);return this}
  box(w,h,d,x,y,z,c){
    const X=[x-w/2,x+w/2],Y=[y-h/2,y+h/2],Z=[z-d/2,z+d/2];
    this.face([[X[0],Y[0],Z[0]],[X[1],Y[0],Z[0]],[X[1],Y[1],Z[0]],[X[0],Y[1],Z[0]]],c,[0,0,-1]);
    this.face([[X[0],Y[0],Z[1]],[X[1],Y[0],Z[1]],[X[1],Y[1],Z[1]],[X[0],Y[1],Z[1]]],c,[0,0,1]);
    this.face([[X[0],Y[0],Z[0]],[X[0],Y[1],Z[0]],[X[0],Y[1],Z[1]],[X[0],Y[0],Z[1]]],c,[-1,0,0]);
    this.face([[X[1],Y[0],Z[0]],[X[1],Y[1],Z[0]],[X[1],Y[1],Z[1]],[X[1],Y[0],Z[1]]],c,[1,0,0]);
    this.face([[X[0],Y[1],Z[0]],[X[1],Y[1],Z[0]],[X[1],Y[1],Z[1]],[X[0],Y[1],Z[1]]],c,[0,1,0]);
    this.face([[X[0],Y[0],Z[0]],[X[1],Y[0],Z[0]],[X[1],Y[0],Z[1]],[X[0],Y[0],Z[1]]],c,[0,-1,0]);return this}
  // tapered cylinder along an axis ('x','y' or 'z'), r0 at the low end
  cyl(r0,r1,len,x,y,z,axis,c,seg=14,caps=true){
    const P=(a,r,t)=>{const u=Math.cos(a)*r,v=Math.sin(a)*r;return axis==='y'?[x+u,y+t,z+v]:axis==='z'?[x+u,y+v,z+t]:[x+t,y+u,z+v]};
    const N=a=>{const q=P(a,1,0);return[q[0]-x,q[1]-y,q[2]-z]};
    for(let i=0;i<seg;i++){const a=i/seg*6.28319,b=(i+1)/seg*6.28319;
      const k=[this.vert(P(a,r0,-len/2),N(a),c),this.vert(P(b,r0,-len/2),N(b),c),this.vert(P(b,r1,len/2),N(b),c),this.vert(P(a,r1,len/2),N(a),c)];
      this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}
    if(caps)for(const e of[-1,1]){const r=e<0?r0:r1;if(r<.01)continue;const o=axis==='y'?[0,e,0]:axis==='z'?[0,0,e]:[e,0,0];
      this.face(Array.from({length:seg},(_,i)=>P(i/seg*6.28319,r,e*len/2)),c,o)}
    return this}
  cone(r,h,x,y,z,c0,c1,seg=7,rot=0){
    for(let i=0;i<seg;i++){const a=rot+i/seg*6.28319,b=rot+(i+1)/seg*6.28319,m=(a+b)/2;
      this.face([[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],[x,y+h,z]],[c0,c0,c1],[Math.cos(m),.4,Math.sin(m)])}return this}
  blob(r,sy,x,y,z,c0,c1){
    const t=1.618,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(q=>q.map(w=>w/1.902));
    const f=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
    for(let i=0;i<60;i+=3){const q=[v[f[i]],v[f[i+1]],v[f[i+2]]],o=[0,1,2].map(k=>q[0][k]+q[1][k]+q[2][k]);
      this.face(q.map(w=>[x+w[0]*r,y+w[1]*r*sy,z+w[2]*r]),q.map(w=>mix(c0,c1,(w[1]+1)/2)),o)}return this}
  roof(w,h,d,x,y,z,c,hip=0){
    const a=w/2,b=d/2,r=[[x,y+h,z-b+hip],[x,y+h,z+b-hip]];
    this.face([[x-a,y,z-b],[x-a,y,z+b],r[1],r[0]],c,[-1,1,0]);this.face([[x+a,y,z-b],[x+a,y,z+b],r[1],r[0]],c,[1,1,0]);
    this.face([[x-a,y,z-b],[x+a,y,z-b],r[0]],c,[0,.5,-1]);this.face([[x-a,y,z+b],[x+a,y,z+b],r[1]],c,[0,.5,1]);return this}
  mesh(name,scene,mat){if(this.one?._gen===SL.now()&&this.one.geometry?.getVertexBuffer('position')?.getData()&&this.oneN===this.i.length)return twin(this.one,name,scene,mat);const m=new BABYLON.Mesh(name,scene),d=new BABYLON.VertexData();
    const P=this.p.slice(),T=this.t?.slice();unstick(P,this.n,this.c,this.i,T);d.positions=new Float32Array(P);d.normals=new Float32Array(this.n);d.colors=new Float32Array(this.c);d.indices=new Uint32Array(this.i);if(T)d.uvs=new Float32Array(T);d.applyToMesh(m);
    m.material=mat;m.isPickable=false;m.hasVertexAlpha=false;this.one=m;this.oneN=this.i.length;return m}
}

class Line{ // the track centre line
  constructor(d){this.d=d;this.x=d.x;this.y=d.y;this.z=d.z;this.st=d.step;this.n=d.x.length;this.len=(this.n-1)*d.step}
  cub(a,i,t){const n=this.n-1,p=a[Math.max(0,i-1)],q=a[i],r=a[Math.min(n,i+1)],s=a[Math.min(n,i+2)];
    return[q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p))),.5*(r-p+t*(2*(2*p-5*q+4*r-s)+3*t*(3*(q-r)+s-p)))/this.st]}
  at(s){s=clamp(s,0,this.len-.01);const i=Math.floor(s/this.st),t=s/this.st-i,[x,dx]=this.cub(this.x,i,t),[z,dz]=this.cub(this.z,i,t),[y,dy]=this.cub(this.y,i,t),l=Math.hypot(dx,dz);
    return{x,y,z,tx:dx/l,tz:dz/l,g:dy}}
  off(s,lat,h=0){const p=this.at(s);return[p.x+p.tz*lat,p.y+h,p.z-p.tx*lat]}
  curve(s){const a=this.at(s-12),b=this.at(s+12);return Math.abs(Math.atan2(a.tx*b.tz-a.tz*b.tx,a.tx*b.tx+a.tz*b.tz))/24}
}

function sweep(g,line,a,b,step,prof,cols,inward){ // extrude a cross-section along the track
  const n=Math.max(1,Math.round((b-a)/step));let prev=null;
  const cen=prof.reduce((q,p)=>[q[0]+p[0]/prof.length,q[1]+p[1]/prof.length],[0,0]);
  for(let i=0;i<=n;i++){const s=a+(b-a)*i/n,p=line.at(s),row=prof.map(q=>[p.x+p.tz*q[0],p.y+q[1],p.z-p.tx*q[0]]);
    if(prev)for(let k=0;k<prof.length-1;k++){
      let o=[(prof[k][0]+prof[k+1][0])/2-cen[0],(prof[k][1]+prof[k+1][1])/2-cen[1]];if(inward)o=[-o[0],-o[1]];
      g.face([prev[k],prev[k+1],row[k+1],row[k]],Array.isArray(cols[0])?cols[k]:cols,[p.tz*o[0],o[1],-p.tx*o[0]])}
    prev=row}
}

class World{
  constructor(scene,d,img,plants,far,part,town){{const S=d.steam||[],o=S.filter(q=>!q.el);if(part.electric)World.sink(d,o);for(const q of S)if(q.el)World.sink(q,part.electric?o:[d,...o])}this.fd=far;this.part=part;this.at0=part.meta?[part.meta.dx,part.meta.dz]:null;this.townData=town;this.sc=scene;this.X1=(d.nx-1)*d.cell;this.Z1=(d.nz-1)*d.cell;this.flora=new Flora(this,plants);this.d=d;this.line=new Line(d);this.groups=[];
    const n=d.nx*d.nz;this.H=new Float32Array(n);this.hole=new Uint8Array(n);
    for(let i=0;i<n;i++){this.H[i]=(img[i*4]*256+img[i*4+1])/d.scale+d.base;this.hole[i]=img[i*4+2]>128?1:0}
    this.td=new Float32Array(n).fill(99);this.cd=new Float32Array(n).fill(99);
    this.tuns=d.tunnels;
    for(let i=0;i<this.line.n;i++){const s=i*d.step;if(this.inT(s,-12))continue;this.stamp(this.td,d.x[i],d.z[i],48)}
    // where the steam railroad runs through a trolley landscape, trees and houses keep clear of it as they do of the line itself
    this.steam=(d.steam||[]).map(q=>({el:q.el,plain:q.plain,second:q.second,sites:q.sites,L:new Line({x:q.x,y:q.y,z:q.z,step:q.step}),depots:q.depots}));{const q=Western.line(this);if(q)this.steam.push(q)}if(this.steam.length){this.own=this.td.slice();if(this.part.main&&this.steam.some(q=>q.el)){this.hard=this.td.slice();for(const q of this.steam)if(!q.el)for(let i=0;i<q.L.n;i++)this.stamp(this.hard,q.L.x[i],q.L.z[i],48)}for(const{L}of this.steam)for(let i=0;i<L.n;i++)this.stamp(this.td,L.x[i],L.z[i],48)}
    this.streams=d.streams?d.streams.map(q=>q.p):[d.creek];this.shy();for(const c of this.streams)for(let i=0;i+1<c.length;i++)for(let k=0;k<2;k++){const a=c[i],b=c[i+1];this.stamp(this.cd,a[0]+(b[0]-a[0])*k/2,a[2]+(b[2]-a[2])*k/2,d.streams?34:20,((a[3]||1)-1)*7.6)}
    for(const q of d.lakes||[]){const[x,z,,rx,rz]=q,c=d.cell;for(let j=Math.max(0,(z-rz*1.3)/c|0);j<=Math.min(d.nz-1,(z+rz*1.3)/c);j++)for(let i=Math.max(0,(x-rx*1.3)/c|0);i<=Math.min(d.nx-1,(x+rx*1.3)/c);i++){const X=i*c-x,Z=j*c-z,e=Math.hypot(X/rx,Z/rz)*(1+.12*Math.sin(Math.atan2(Z,X)*3+1)),o=(e-1)*Math.min(rx,rz)+7.6,k=j*d.nx+i;if(o<this.cd[k])this.cd[k]=Math.max(0,o)}}
  }
  // The survey maps draw a creek and the railroad beside it with one pen, so in a narrow valley they touch. The water is moved to the side it is on
  // until its bed fits beside the track; at a bridge, and where it passes under in a culvert, it stays.
  shy(){const d=this.d;if(d.shied)return;d.shied=1;const T=[[this.line,(d.bridges||[]).concat((this.tuns||[]).map(t=>[t[0]-9,t[1]+9]))],...this.steam.map(q=>[q.L,[]])];
    for(const c of this.streams){if(!c||c.length<20)continue;const n=c.length,X=new Float32Array(n),Z=new Float32Array(n);let any=0;
      for(const[L,B]of T){const lat=new Float32Array(n).fill(1e3),at=new Int32Array(n),want=i=>7.6*(c[i][3]||1)+8.5;
        for(let i=0;i<n;i++){const R=want(i)+3;if(this.s2(this.td,c[i][0],c[i][2])>Math.min(47,R))continue;let m=1e9,b=0;for(let k=0;k<L.n;k++){const e=(L.x[k]-c[i][0])**2+(L.z[k]-c[i][2])**2;if(e<m){m=e;b=k}}if(m>R*R)continue;const p=L.at(b*L.st);lat[i]=(c[i][0]-p.x)*p.tz-(c[i][2]-p.z)*p.tx;at[i]=b}
        const F=new Float32Array(n);for(let i=0;i<n;){if(lat[i]===1e3){i++;continue}let j=i;const sg=Math.sign(lat[i])||1;while(j<n&&lat[j]!==1e3&&(Math.sign(lat[j])||1)===sg)j++;
          if(j-i>=5)for(let k=i;k<j;k++){let f=Math.min(1,(k-i+1)/4*(i&&lat[i-1]!==1e3?1:4),(j-k)/4*(j<n&&lat[j]!==1e3?1:4));for(const[a,b]of B){const s=at[k]*L.st,o=s<a?a-s:s>b?s-b:0;f=Math.min(f,clamp((o-6)/22,0,1))}F[k]=sg*f*Math.max(0,want(k)-Math.abs(lat[k]))}i=j}
        const G=F.map((v,i)=>{let m=0;for(let k=-3;k<=3;k++){const u=F[i+k]||0;if(Math.abs(u)>Math.abs(m))m=u}return m});let last=0;
        for(let i=0;i<n;i++){let s=0,q=0;for(let k=-3;k<=3;k++)if(i+k>=0&&i+k<n){s+=G[i+k];q++}s/=q;if(!s)continue;any=1;const b=at[i]||last;if(at[i])last=at[i];else if(!b)continue;const p=L.at(b*L.st);X[i]+=p.tz*s;Z[i]-=p.tx*s}}
      if(any)for(let i=0;i<n;i++){c[i][0]+=X[i];c[i][2]+=Z[i]}}}
  // electric cars ran on rails laid level with the street or the ground beside it, not on a raised bed: bring the track down to a hand's
  // breadth over the ground, except for the last metres before it crosses a steam railroad on the level
  static sink(D,others){if(D.sunk)return;D.sunk=1;const n=D.x.length,st=D.step,f=new Float32Array(n).fill(1);D.y=[...D.y];for(const o of others)for(let i=0;i<n;i+=1)for(let k=0;k<o.x.length;k+=2)if(Math.abs(o.x[k]-D.x[i])<9&&Math.abs(o.z[k]-D.z[i])<9&&Math.abs(o.y[k]-D.y[i])<2.5){const r=Math.ceil(58/st);for(let j=Math.max(0,i-r);j<=Math.min(n-1,i+r);j++){const t=clamp((Math.abs(j-i)*st-8)/50,0,1);f[j]=Math.min(f[j],t*t*(3-2*t))}break}for(let i=0;i<n;i++)D.y[i]-=.56*f[i]}
  inT(s,p=0){for(const t of this.tuns)if(s>t[0]-p&&s<t[1]+p)return true;return false}
  stamp(f,x,z,r,wide=0){const{cell:c,nx,nz}=this.d,k=Math.ceil((r+wide)/c),a=Math.round(x/c),b=Math.round(z/c);
    for(let j=Math.max(0,b-k);j<=Math.min(nz-1,b+k);j++)for(let i=Math.max(0,a-k);i<=Math.min(nx-1,a+k);i++){const q=Math.max(0,Math.hypot(i*c-x,j*c-z)-wide);if(q<f[j*nx+i])f[j*nx+i]=q}}
  s2(f,x,z){const{cell:c,nx,nz}=this.d;x=clamp(x/c,0,nx-1.001);z=clamp(z/c,0,nz-1.001);const i=x|0,j=z|0,u=x-i,v=z-j,k=j*nx+i;
    return(f[k]*(1-u)+f[k+1]*u)*(1-v)+(f[k+nx]*(1-u)+f[k+nx+1]*u)*v}
  h(x,z){return this.s2(this.H,x,z)}
  // roughly how far a place is from the rails, by squares of 40 m
  away(x,z){const a=x/40|0,b=z/40|0,k=a*4096+b,M=this.aways??=new Map();let q=M.get(k);if(q===undefined){q=1e18;const L=this.line,X=a*40+20,Z=b*40+20;for(let i=0;i<L.n;i+=6)q=Math.min(q,(L.x[i]-X)**2+(L.z[i]-Z)**2);M.set(k,q=Math.sqrt(q))}return q}
  mat(name,o={}){const m=new BABYLON.StandardMaterial(name,this.sc);m.specularColor=new BABYLON.Color3(0,0,0);m.backFaceCulling=false;Object.assign(m,o);return m}

  async build(tick){Geo.world=this;
    this.solid=this.mat('solid');const T=this.tiles=World.tiles??=surfaceTiles(this.sc),sf=(n,o)=>{const m=this.mat(n);new Surface(m,{d:T.dapple,...o});return m};this.wood=sf('wood',{a:T.wood,size:1.6,bump:1.1,shade:.8});this.post=sf('post',{a:T.wood,size:1.6,bump:1.1,shade:.8,up:true});this.stone=sf('stone',{a:T.gravel,size:1.5,bump:2.4,shade:1,dapple:.35});this.wall=sf('wall',{a:T.rock,size:3.4,bump:1.8,shade:1});this.shadeMat=this.mat('shade',{alpha:.3,disableLighting:true,diffuseColor:new BABYLON.Color3(0,0,0),disableDepthWrite:true});
    {const P=this.skin=World.skin??=paintBuildings(this.sc);this.front=this.mat('front');new Facade(this.front,{a:P.info,b:P.col,d:T.dapple,bump:1.5});this.shingle=this.mat('shingle');new Facade(this.shingle,{roof:true,a:P.shingle,b:P.shingle,d:T.dapple,bump:1.4})}
    this.lamps=new Lamps(this);this.thin=new Thin(this);this.cards=new Cards(this);const go=(o,n,...a)=>SL.run(o,n,...a),nap=()=>SL.nap();await nap();this.chooseSides();await nap();this.town_=new Town(this,this.townData);if(this.part.loop)this.farm=new Farm(this);await go(this.town_,'grade');if(this.part.loop&&this.part.sea!=null)await go(this,'beach');await nap();if(this.farm)this.part={...this.part,fields:this.farm.fields()};await nap();this.ranch=new Ranch(this);await go(this.ranch,'choose');await nap();this.vernal=new Vernal(this);
    await tick('Shaping the hills');await go(this,'terrain');await go(this,'horizon');if(World.wide&&this.at0)await go(this,'mountains');
    this.findLane();await tick('Laying the track');await go(this,'track');if(this.steam.length){await go(this,'steamTrack');await go(this,'westernWorks')}await go(this,'bridges');await nap();this.tunnel();await nap();await go(this,'creek');if(this.part.sea!=null)await go(this,'ocean');await nap();
    freeCopies(this.sc);await tick('Building the stations');this.life=new Life(this);await go(this,'towns');await nap();this.sky();
    freeCopies(this.sc);await tick('Growing the trees');await this.flora.models();await nap();this.ranch.season();await this.cards.bake(this.town_.cardModels());await tick('Planting the forest');await go(this.flora,'plant');freeCopies(this.sc);await go(this.lamps,'stations');await go(this.life,'build');await go(this.ranch,'build');await go(this.thin,'build');await go(this.cards,'build');await go(this.water,'shafts');
  }
  // the places kept free of trees and houses that could matter at a point: looked up on a 40 m grid, because the city has thousands of them
  clearings(x,z){const A=this.noTree,G=this.ntG?.A===A?this.ntG:this.ntG={A,n:0,m:new Map()};for(;G.n<A.length;G.n++){const u=A[G.n],r=u[2]+6;for(let i=(u[0]-r)/40|0;i<=((u[0]+r)/40|0);i++)for(let j=(u[1]-r)/40|0;j<=((u[1]+r)/40|0);j++){const k=i*8192+j,c=G.m.get(k);c?c.push(u):G.m.set(k,[u])}}return G.m.get((x/40|0)*8192+(z/40|0))||World.NONE}
  // ---- two tracks: trolleys and trains keep to the right, so which of the two they run on depends on the way they go
  findLane(){this.lane=null;const D=this.part.double;if(!D)return;const L=this.line,n=Math.ceil(L.len/5)+1,A=new Float32Array(n).fill(NaN),q=this.steam.find(q=>q.second&&!!q.el===!!this.part.electric);if(!q)return;let j=0;const S=q.L;
    for(let i=0;i<n;i++){const p=L.at(i*5);let b=1e9;const from=i?Math.max(0,j-8):0,to=i&&b!==null&&A[i-1]===A[i-1]?Math.min(S.n,j+12):S.n;let k0=j;for(let k=from;k<to;k++){const d=(S.x[k]-p.x)**2+(S.z[k]-p.z)**2;if(d<b){b=d;k0=k}}if(b>64)continue;j=k0;
      let v=null;for(const k of[k0-1,k0]){if(k<0||k+1>=S.n)continue;const a0=(S.x[k]-p.x)*p.tx+(S.z[k]-p.z)*p.tz,a1=(S.x[k+1]-p.x)*p.tx+(S.z[k+1]-p.z)*p.tz;if(a0*a1>0||a0===a1)continue;const t=a0/(a0-a1),x=S.x[k]+(S.x[k+1]-S.x[k])*t,z=S.z[k]+(S.z[k+1]-S.z[k])*t;v=(x-p.x)*p.tz-(z-p.z)*p.tx;break}if(v!=null)A[i]=v}
    if(A[0]!==A[0]&&A[1]===A[1])A[0]=A[1];for(let i=0;i<n;i++)if(A[i]!==A[i])A[i]=0;this.lane=A}
  laneAt(s){const A=this.lane;if(!A)return 0;const u=clamp(s/5,0,A.length-1.001),i=u|0;return A[i]+(A[i+1]-A[i])*(u-i)}
  // how far beside the main line a train going this way runs, and the point on its track
  keep(s,D){const v=this.laneAt(s);return v*D>0?v:0}
  rail(s,D){const p=this.line.at(s),v=this.keep(s,D);if(v){p.x+=p.tz*v;p.z-=p.tx*v}return p}
  // from the main line to the nearest rail on side k: people wait beyond the second track, not on it
  edge(s,k){return Math.max(0,k*this.laneAt(s))}
  chooseSides(){ // which side each depot stands on, and level ground for it
    this.rails=new RailBridges(this);
    const L=this.line,{cell:c,nx,nz}=this.d;this.depots=[];
    for(const[name,s0]of this.d.stations){const s=Math.max(62,s0);
      const cost=k=>{let q=0;const want=this.part.stations?.find(e=>e[0]===name)?.[2];if(want&&want!==k)q+=1e3;for(const T of this.steam||[])if(!T.second&&!T.el){let m=0;for(const o of[-16,-8,0,8,16])for(const l of[6,10,14]){const c=L.off(s+o,k*l);for(let i=0;i<T.L.n;i++)if(Math.abs(T.L.x[i]-c[0])<4&&Math.abs(T.L.z[i]-c[2])<4){m=1;break}}q+=m*400} /* a depot never stands on another line's track */for(const o of[-24,0,24]){const[x,,z]=L.off(s+o,k*20);if(this.part.loop)for(const r of this.townData.roads)if(r.k==='hwy')for(let i=0;i<r.p.length;i+=2)if(Math.abs(r.p[i][0]-x)<9&&Math.abs(r.p[i][1]-z)<9)q+=.2}for(let a=-14;a<=14;a+=7){const[x,y,z]=L.off(s+a,k*13);q+=Math.abs(this.h(x,z)-y)+(this.s2(this.cd,x,z)<16?9:0)}return q};
      const side=this.part.electric?-1:cost(1)<=cost(-1)?1:-1;this.depots.push({name,s,side});if(this.part.electric&&this.inStreet(s,5))continue;
      const p=L.at(s);
      for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){const a=Math.round(p.x/c)+i,b=Math.round(p.z/c)+j;if(a<0||b<0||a>=nx||b>=nz)continue;
        const dx=a*c-p.x,dz=b*c-p.z,al=dx*p.tx+dz*p.tz,la=(dx*p.tz-dz*p.tx)*side,o=Math.max(Math.abs(al)-22,la-15,-la-3,0);
        if(o<12&&la>-4&&this.cd[b*nx+a]>9){const t=o/12,w=1-t*t*(3-2*t),k=b*nx+a;this.H[k]=this.H[k]*(1-w)+(p.y-(this.part.electric?.2:.75))*w}}}
  }
  ground(x,z,far){ // colour of the earth
    const n=noise(x/70,z/70),m=noise(x/14+9,z/14),y=this.h(x,z),e=6,gx=(this.h(x+e,z)-this.h(x-e,z))/12,gz=(this.h(x,z+e)-this.h(x,z-e))/12,sl=Math.hypot(gx,gz);
    const[t,,cov]=this.flora.type(x+(m-.5)*22,z+(n-.5)*30),shady=SHADY[t],town=this.town(x,z);
    let fm=null;if(t>11){const F=this.farm;if(t===12)fm=F.tint(x,z,m,n)}const grass=mix(hex('#b3a760'),hex('#7f8c48'),clamp(n*1.4-.1,0,1)),brush=mix(hex('#8c8354'),hex('#6a7045'),m),duff=mix(hex('#55492e'),hex('#465530'),m),litter=mix(hex('#8c8448'),hex('#626e38'),m);
    let c=fm?fm:t===12||t===16?mix(grass,hex('#9c8a62'),.35):t===13?mix(hex('#5b6a35'),hex('#3f5430'),m):t===14?mix(hex('#8a8450'),hex('#5f6b38'),m):t===17?mix(hex('#8d8a5c'),hex('#6c7348'),m):t===0||t===15?grass:t===1?mix(grass,brush,.75):mix(grass,shady?duff:litter,clamp(cov*1.3,.6,1)*(.35+.65*town));
    if(far&&t<12)c=mix(c,shady?mix(hex('#2a4025'),hex('#38522d'),m):t===1?mix(hex('#5d673c'),hex('#6f7444'),m):mix(hex('#455729'),hex('#596a32'),m),(t===0?.35:.92)*town);
    c=mix(c,hex('#93805c'),clamp((sl-.75)*1.6,0,.6));
    const q=this.s2(this.td,x,z);if(q<9)c=mix(hex('#8a7c62'),c,clamp((q-3.5)/5.5,0,1));
    const vp=this.vernal?.at(x,z)??9,w=vp<2?99:this.s2(this.cd,x,z);if(vp<1.5)c=mix(hex('#9a8c62'),c,clamp((vp-.7)/.8,0,1));if(w<11)c=mix(hex('#8d8672'),c,clamp((w-4)/7,0,1));if(w<7)c=mix(c,hex('#4f4a38'),clamp((7-w)/4,0,1)*.6);
    if(this.part.sea!=null&&y<4.5&&(this.part.loop?this.s2(this.cd,x,z)>30:z<3200)&&(y<1.2||[[50,0],[-50,0],[0,-50],[35,-35],[-35,-35],[0,-110]].some(o=>this.h(x+o[0],z+o[1])<.4)))c=mix(hex(y<.9?'#a3946f':'#d6c59b'),c,clamp((y-2.6)/1.7,0,1));const rr=this.s2(this.rd,x,z);if(rr<3)c=mix(hex('#9c8c66'),c,clamp((rr+1)/4,.25,1));
    {const c0=c;c=this.ranch.tint(x,z,c);this.turf=c!==c0?0:(shady?.12:t===12?this.farm.turf:[1,.35,0,0,0,.55,.5,.4,.6,.7,0,.6,0,.4,.7,1,.65,.4,.6][t]??.5)*clamp((q-3.5)/4,0,1)*clamp((w-4)/7,0,1)*clamp((rr-.4)/2.4,0,1)*(1-clamp((sl-.75)*1.4,0,.7))}const f=.92+.26*m;return[c[0]*f,c[1]*f,c[2]*f,gx,gz,y,shady?town*clamp((q-2)/5,.35,1):t===5||t===6||t===9?.45*town:0]}
  shadeInst(M){ // a dark disc that fades out at its rim
    const m=new BABYLON.Mesh('shade',this.sc),d=new BABYLON.VertexData(),p=[0,0,0],c=[0,0,0,1],ix=[];for(const[r,a]of[[.62,.8],[1.12,0]])for(let i=0;i<12;i++){p.push(Math.cos(i/6*Math.PI)*r,0,Math.sin(i/6*Math.PI)*r);c.push(0,0,0,a)}
    for(let i=0;i<12;i++){const j=(i+1)%12;ix.push(0,1+i,1+j,1+i,13+i,13+j,1+i,13+j,1+j)}d.positions=p;d.colors=c;d.normals=p.map((_,i)=>i%3===1?1:0);d.indices=ix;d.applyToMesh(m);m.material=this.shadeMat;m.alphaIndex=1.5;m.isPickable=false;this.inst(m,M);m.hasVertexAlpha=true;return m}
  land(x,z){ // height anywhere, using the coarse map past the edge
    const[FW,FH]=this.part.farGrid;if(x>=0&&z>=0&&x<=this.X1&&z<=this.Z1)return this.h(x,z);const e=Math.min(x+9000,z+9000,(FW-2)*60-9000-x,(FH-2)*60-9000-z),w=World.wide&&this.at0?clamp(1-e/1200,0,1):0,far=w?this.landWide(x,z):0;if(w===1)return far; // the fine map eases into the wide one near its edge
    const u=clamp((x+9000)/60,0,FW-1.1),v=clamp((z+9000)/60,0,FH-1.1),i=u|0,j=v|0,a=u-i,b=v-j,g=(p,q)=>{const k=(q*FW+p)*4;return(this.fd[k]*256+this.fd[k+1])/50-10},y=(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b;return y+(far-y)*w}
  landWide(x,z){const{d,W,H}=World.wide,u=clamp((x+this.at0[0]+50000)/240,0,W-1.1),v=clamp((z+this.at0[1]+72000)/240,0,H-1.1),i=u|0,j=v|0,a=u-i,b=v-j,g=(p,q)=>{const k=(q*W+p)*4;return(d[k]*256+d[k+1])/30-10};return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b}
  // sorts the triangles of a wide piece of ground into n by n squares, so that those behind the rider are not drawn
  static squares(m,v,n){const p=v.positions,ix=v.indices;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<p.length;i+=3){a=Math.min(a,p[i]);b=Math.max(b,p[i]);c=Math.min(c,p[i+2]);d=Math.max(d,p[i+2])}const T=ix.length/3,w=new Uint8Array(T),N=new Uint32Array(n*n+1);
    for(let t=0;t<T;t++){const k=ix[t*3]*3,q=Math.min(n-1,(p[k]-a)/(b-a)*n|0)+n*Math.min(n-1,(p[k+2]-c)/(d-c)*n|0);w[t]=q;N[q+1]++}for(let q=0;q<n*n;q++)N[q+1]+=N[q];const at=N.slice(),o=new Uint32Array(T*3);for(let t=0;t<T;t++){const k=at[w[t]]++*3;o[k]=ix[t*3];o[k+1]=ix[t*3+1];o[k+2]=ix[t*3+2]}
    v.indices=o;v.applyToMesh(m);m.subMeshes=[];for(let q=0;q<n*n;q++)if(N[q+1]>N[q])new BABYLON.SubMesh(0,0,p.length/3,N[q]*3,(N[q+1]-N[q])*3,m)}
  horizon(){const[W,Z]=this.part.farGrid,X1=this.X1-34,Z1=this.Z1-34,pos=[],nor=[],col=[],ix=[];for(let j=0;j<Z;j++)for(let i=0;i<W;i++){const x=i*60-9000,z=j*60-9000,y=this.land(x,z),gx=(this.land(x+60,z)-this.land(x-60,z))/120,gz=(this.land(x,z+60)-this.land(x,z-60))/120,l=Math.hypot(gx,1,gz),inn=x>30&&z>30&&x<X1&&z<Z1,m=noise(x/90,z/90),c=this.tint(x,z,y,this.flora.beyond(x,z)[0],m);
      pos.push(x,inn?y-60:y-1.5,z);nor.push(-gx/l,1/l,-gz/l);col.push(...c,1-this.turf);if(i&&j&&!(x>90&&z>90&&x<X1&&z<Z1)){const k=j*W+i;ix.push(k-W-1,k-W,k,k-W-1,k,k-1)}}
    const m=new BABYLON.Mesh('horizon',this.sc),v=new BABYLON.VertexData();v.positions=pos;v.normals=nor;v.colors=col;v.indices=ix;if(World.lone())v.indices=World.halve(ix,W);World.squares(m,v,6);m.material=this.hills();m.isPickable=false;m.hasVertexAlpha=false;m.freezeWorldMatrix()}
  tint(x,z,y,t,m){const c=this.tint0(x,z,y,t,m);this.turf=SHADY[t]?.05:t===1?.3:t===12?this.farm.turf:t===0?1:.3;return c}
  hills(){return this.hillM??=(()=>{const m=this.mat('hills');new Turf(m);return m})()}
  tint0(x,z,y,t,m){return mix(SHADY[t]?mix(hex('#2a4025'),hex('#3b552f'),m):t===1?mix(hex('#5d673c'),hex('#74784a'),m):t===12?this.farm.tint(x,z,m,.5):t===0?mix(hex('#a59c5c'),hex('#7d8446'),m):mix(hex('#455729'),hex('#5e6e35'),m),hex('#8fa6a0'),0)}
  dry(x,z){return this.at0?1-.72*clamp((x+this.at0[0]+.9*(z+this.at0[1])-6000)/16000,0,1):1} // the ranges east of the valley are mostly grass
  mountains(){ // the ranges beyond, on one coarse map shared by the whole loop: the bays, the coast hills and the Diablo Range
    const{W,H}=World.wide,[FW,FH]=this.part.farGrid,ax=-50000-this.at0[0],az=-72000-this.at0[1],R=62000,i0=Math.max(0,Math.ceil((-R-ax)/240)),i1=Math.min(W-1,Math.floor((this.X1+R-ax)/240)),j0=Math.max(0,Math.ceil((-R-az)/240)),j1=Math.min(H-1,Math.floor((this.Z1+R-az)/240)),w=i1-i0+1,h=j1-j0+1;
    const pos=new Float32Array(w*h*3),nor=new Float32Array(w*h*3),col=new Float32Array(w*h*4),Y=new Float32Array(w*h),ix=[],xe=(FW-2)*60-9000,ze=(FH-2)*60-9000,sea=hex('#4f7486');
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)Y[j*w+i]=this.landWide((i+i0)*240+ax,(j+j0)*240+az);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i,x=(i+i0)*240+ax,z=(j+j0)*240+az,y=Y[k],gx=(Y[j*w+Math.min(w-1,i+1)]-Y[j*w+Math.max(0,i-1)])/480,gz=(Y[Math.min(h-1,j+1)*w+i]-Y[Math.max(0,j-1)*w+i])/480,l=Math.hypot(gx,1,gz),m=noise(x/420,z/420),wet=y<.6,inn=x>-8700&&z>-8700&&x<xe-300&&z<ze-300;
      // woods hold to the coast side and the shaded slopes, grass and scattered oak to the dry inland ranges
      let c=sea;this.turf=0;if(!wet){const sl=Math.hypot(gx,gz),dry=clamp((x+this.at0[0]+.9*(z+this.at0[1])-6000)/16000,0,1),q=.75-dry*.95-gz/Math.max(sl,.05)*.3+(m-.5)*.9;c=this.tint(x,z,y,sl<.03?0:this.flora.wide(x,z)?.[0]??(q>.45?2:q>.1?5:q>-.12?1:0),m)}
      pos[k*3]=x;pos[k*3+1]=wet?this.part.sea!=null?-4:0:inn?y-90:y-3;pos[k*3+2]=z;nor[k*3]=-gx/l;nor[k*3+1]=1/l;nor[k*3+2]=-gz/l;col[k*4]=c[0];col[k*4+1]=c[1];col[k*4+2]=c[2];col[k*4+3]=1-this.turf;
      if(i&&j&&!(x>-8400&&z>-8400&&x<xe-300&&z<ze-300))ix.push(k-w-1,k-w,k,k-w-1,k,k-1)}
    const m=new BABYLON.Mesh('mountains',this.sc),v=new BABYLON.VertexData();v.positions=pos;v.normals=nor;v.colors=col;v.indices=ix;if(World.lone())v.indices=World.halve(ix,w);World.squares(m,v,8);m.material=this.hills();m.isPickable=false;m.hasVertexAlpha=false;m.freezeWorldMatrix()}
  town(x,z){ // 1 in the country, small where a town has been cleared
    let w=1;for(const q of this.depots){q.p??=this.line.at(q.s);const r=Math.hypot(x-q.p.x,z-q.p.z),k=this.part.clear[q.name]??125,[R,lo]=k.length?k:[k,.3];if(!R)continue;w*=clamp((r-R*.35)/(R*.65),lo,1)}return w}
  townness(x,z){return clamp((1-this.town(x,z))/.7,0,1)}
  terrain(){
    const{cell:c,nx,nz}=this.d,N=48,big=new Map(),lone=World.lone(),plain=new Map(),plainOf=K=>{let B=plain.get(K);if(!B)plain.set(K,B={pos:[],nor:[],col:[],sf:[],ix:[],n:0,ms:[]});return B};
    const mat=this.mat('ground');new Turf(mat);new Surface(mat,{ground:true,a:this.tiles.earth,b:this.tiles.rock,d:this.tiles.dapple,size:3.1,bump:1.7,shade:1});
    for(let cz=0;cz<nz-1;cz+=N)for(let cx=0;cx<nx-1;cx+=N){
      const mx=(cx+N/2)*c,mz=(cz+N/2)*c;let dm=1e9;for(let i=0;i<this.line.n;i+=6)dm=Math.min(dm,Math.hypot(this.d.x[i]-mx,this.d.z[i]-mz));
      let wet=false;for(let j=0;j<=N&&!wet;j+=2)for(let i=0;i<=N;i+=2)if(this.cd[Math.min(nz-1,cz+j)*nx+Math.min(nx-1,cx+i)]<14){wet=true;break}
      let paved=false;for(let j=0;j<=N&&!paved;j++)for(let i=0;i<=N;i++)if(this.rd[Math.min(nz-1,cz+j)*nx+Math.min(nx-1,cx+i)]<4){paved=true;break}
      let coast=false;if(this.part.loop&&this.part.sea!=null&&dm<1400){let lo=false,hi=false;for(let j=0;j<=N;j+=2)for(let i=0;i<=N;i+=2)this.H[Math.min(nz-1,cz+j)*nx+Math.min(nx-1,cx+i)]<.5?lo=true:hi=true;coast=lo&&hi}const lp=this.part.loop,k=dm<330||coast||(wet&&(!lp||dm<1300))||(paved&&dm<(lp?620:2600))?1:dm<800?2:dm<1700?4:8,M=N/k,W=M+3,pos=new Float32Array(W*W*3),nor=new Float32Array(W*W*3),col=new Float32Array(W*W*4),sf=new Float32Array(W*W*2),ix=[];
      for(let j=0;j<W;j++)for(let i=0;i<W;i++){const a=clamp(i-1,0,M),b=clamp(j-1,0,M),X=Math.min(cx+a*k,nx-1),Z=Math.min(cz+b*k,nz-1),q=j*W+i,sk=a!==i-1||b!==j-1;
        const g=this.ground(X*c,Z*c,k>2),l=Math.hypot(g[3],1,g[4]);
        pos.set([X*c,this.H[Z*nx+X]-(sk?k===1&&this.part.through?.5:k*5:0),Z*c],q*3);nor.set([-g[3]/l,1/l,-g[4]/l],q*3);col.set([g[0],g[1],g[2],1-this.turf],q*4);sf.set([g[6],0],q*2);
        if(i<W-1&&j<W-1&&!(k===1&&!sk&&this.hole[Z*nx+X]))ix.push(q,q+1,q+W+1,q,q+W+1,q+W)}
      // the same piece with a quarter of the lines, a little lower so that roads stay on top: drawn instead when far away
      if(lone){const B=plainOf((cx/N>>2)*4096+(cz/N>>2)),st=Math.max(1,4/k),m=M/st,w=m+3,at=i=>i===0?0:i===m+2?W-1:1+(i-1)*st;if(coast)B.keep=true;const P=new Float32Array(w*w*3),Q=new Float32Array(w*w*3),C=new Float32Array(w*w*4),S=new Float32Array(w*w*2),I=[];
        for(let j=0;j<w;j++)for(let i=0;i<w;i++){const q=at(j)*W+at(i),o=j*w+i,sk=!i||!j||i===w-1||j===w-1;for(let n=0;n<3;n++){P[o*3+n]=pos[q*3+n];Q[o*3+n]=nor[q*3+n]}P[o*3+1]-=sk?16:1.2;for(let n=0;n<4;n++)C[o*4+n]=col[q*4+n];S[o*2]=sf[q*2];if(i<w-1&&j<w-1)I.push(o,o+1,o+w+1,o,o+w+1,o+w)}
        B.pos.push(P);B.nor.push(Q);B.col.push(C);B.sf.push(S);B.ix.push(I.map(q=>q+B.n));B.n+=w*w}
      if((lp||lone)&&k>1){const K=(cx/N>>2)*4096+(cz/N>>2);let B=big.get(K);if(!B)big.set(K,B={pos:[],nor:[],col:[],sf:[],ix:[],n:0});for(const[a,b]of[['pos',pos],['nor',nor],['col',col],['sf',sf]])B[a].push(b);B.ix.push(ix.map(q=>q+B.n));B.n+=W*W;continue}
      const m=new BABYLON.Mesh('land',this.sc),v=new BABYLON.VertexData();v.positions=pos;v.normals=nor;v.colors=col;v.indices=ix;v.applyToMesh(m);m.setVerticesData('surf',sf,false,2);
      m.material=mat;m.isPickable=false;m.freezeWorldMatrix();if(k===1)m.receiveShadows=true;if(lone)plainOf((cx/N>>2)*4096+(cz/N>>2)).ms.push(m)}
    // ground well away from the line is drawn in larger pieces
    const join=A=>{let n=0;for(const a of A)n+=a.length;const o=new Float32Array(n);n=0;for(const a of A){o.set(a,n);n+=a.length}return o};for(const[K,B]of big){const m=new BABYLON.Mesh('land',this.sc),v=new BABYLON.VertexData();v.positions=join(B.pos);v.normals=join(B.nor);v.colors=join(B.col);v.indices=B.ix.flat();v.applyToMesh(m);m.setVerticesData('surf',join(B.sf),false,2);m.material=mat;m.isPickable=false;m.freezeWorldMatrix();if(lone)plainOf(K).ms.push(m)}
    this.plain=[];for(const[K,B]of plain){const p=join(B.pos),o={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,ms:B.ms,far:false};for(let i=0;i<p.length;i+=3){o.x0=Math.min(o.x0,p[i]);o.x1=Math.max(o.x1,p[i]);o.z0=Math.min(o.z0,p[i+2]);o.z1=Math.max(o.z1,p[i+2])}this.plain.push(o);if(B.keep||!B.ms.length)continue;
      const m=o.m=new BABYLON.Mesh('landfar',this.sc),v=new BABYLON.VertexData();v.positions=p;v.normals=join(B.nor);v.colors=join(B.col);v.indices=B.ix.flat();v.applyToMesh(m);m.setVerticesData('surf',join(B.sf),false,2);m.material=mat;m.isPickable=false;m.freezeWorldMatrix();m.setEnabled(false)}}
  // a headset that does the drawing itself: it gets a second, plainer set of ground to look at in the distance
  static lone(){return typeof VR!=='undefined'&&VR.alone&&!!navigator.xr}
  // far squares of ground change over to the plain set, and narrow creeks far away are left out. Only with SURF.thrift (Extra light in VR)
  thrift(p){if(!this.plain?.length)return;const T=!!SURF.thrift,R=900;if(!T&&!this.thrifty)return;this.thrifty=T;
    if(!this.runs){this.runs=this.sc.meshes.filter(m=>m.of===this).map(m=>{const c=m.getBoundingInfo().boundingSphere;return{m,x:c.centerWorld.x,z:c.centerWorld.z,r:c.radiusWorld,wide:m.wide,far:false}});for(const c of this.runs)if(c.wide)for(const b of this.plain)if(c.x>b.x0-c.r&&c.x<b.x1+c.r&&c.z>b.z0-c.r&&c.z<b.z1+c.r)b.keep=true}
    for(const b of this.plain){if(!b.m||b.keep)continue;const d=Math.hypot(Math.max(b.x0-p.x,0,p.x-b.x1),Math.max(b.z0-p.z,0,p.z-b.z1)),f=T&&d>(b.far?R-40:R);if(f!==b.far){b.far=f;b.m.setEnabled(f);for(const m of b.ms)m.setEnabled(!f)}}
    for(const c of this.runs){if(c.wide)continue;const d=Math.hypot(c.x-p.x,c.z-p.z)-c.r,f=T&&d>(c.far?R-140:R-100);if(f!==c.far){c.far=f;c.m.setEnabled(!f)}}}
  // the hills far off with every second line left out. A square beside a finer one is cut so that no crack opens between them
  static halve(ix,w){const Q=new Set(),o=[];for(let i=0;i<ix.length;i+=6)Q.add(ix[i]);const big=(x,y)=>{if(x<0||y<0||x+2>=w)return false;const a=y*w+x;return Q.has(a)&&Q.has(a+1)&&Q.has(a+w)&&Q.has(a+w+1)},done=new Set();
    for(const a of Q){const x=a%w&~1,y=(a/w|0)&~1;if(!big(x,y)){o.push(a,a+1,a+w+1,a,a+w+1,a+w);continue}const k=y*w+x;if(done.has(k))continue;done.add(k);const m=k+w+1,R=[k];if(!big(x,y-2))R.push(k+1);R.push(k+2);if(!big(x+2,y))R.push(k+w+2);R.push(k+2*w+2);if(!big(x,y+2))R.push(k+2*w+1);R.push(k+2*w);if(!big(x-2,y))R.push(k+w);
      if(R.length===4)o.push(R[0],R[1],R[2],R[0],R[2],R[3]);else for(let i=0;i<R.length;i++)o.push(m,R[i],R[(i+1)%R.length])}return o}
  // ease the step between dry land and the sea bed into a sloping beach
  beach(){const H=this.H,{nx,nz}=this.d,E=[];for(let j=4;j<nz-4;j++)for(let i=4;i<nx-4;i++){const k=j*nx+i;if(H[k]>9||this.td[k]<15||this.cd[k]<16)continue;let lo=H[k]<.5,hi=!lo;for(const d of[4,-4,4*nx,-4*nx,3*nx+3,3*nx-3,-3*nx+3,-3*nx-3])H[k+d]<.5?lo=true:hi=true;if(lo&&hi)E.push(k)}
    const T=new Float32Array(E.length);for(let n=0;n<4;n++){for(let q=0;q<E.length;q++){const k=E[q];let s=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)s+=H[k+b*nx+a];T[q]=s/25}for(let q=0;q<E.length;q++)H[E[q]]=T[q]}}
  inBridge(s,p=0){return this.d.bridges.some(b=>s>b[0]-p&&s<b[1]+p)}
  track(){
    const L=this.line,S=200,R=rng(8),st=hex('#6f6a63'),st2=hex('#857e72'),rust=hex('#6d4a35'),top=hex('#c4c6c8');
    const tie=new Geo().box(2.6,.17,.24,0,0,0,[1,1,1]);
    const pole=new Geo().cyl(.15,.1,7.6,0,3.3,0,'y',hex('#5b4735'),6).box(2,.12,.12,0,6.6,0,hex('#5b4735'));for(const x of[-.85,-.4,.4,.85])pole.cyl(.05,.05,.14,x,6.73,0,'y',hex('#9fc9b8'),5);
    for(let a=0;a<L.len;a+=S){const b=Math.min(a+S,L.len-.1),g=new Geo(),bal=new Geo(),side=new Geo();
      for(let u=a;u<b;u+=5){const v=Math.min(u+5,b);if(this.inStreet((u+v)/2)){if(this.part.electric){const mn=this.part.main;if(mn&&u>=mn.a&&v<=mn.b&&!this.inBridge((u+v)/2,3))continue;{const paved=/^[CS]1$/.test(this.part.key);sweep(paved?bal:side,L,u,v,5,[[-1.75,-.4],[-1.7,-.09],[1.7,-.09],[1.75,-.4]],hex(paved?'#a59a85':'#a3906b'))};sweep(side,L,u,v,5,[[-7.2,-.45],[-6.4,-.12],[-1.7,-.1],[1.7,-.1],[6.4,-.12],[7.2,-.45]],hex('#a8956f'))}else sweep(bal,L,u,v,5,[[-4.6,-.5],[-4.5,-.1],[4.5,-.1],[4.6,-.5]],hex('#a59a85'));continue}if(this.part.electric){if(!this.inBridge((u+v)/2,1)){const m=(u+v)/2,c=this.byRoad(m)?-.105:-.158;sweep(side,L,u,v,5,[[-4.2,-.55],[-3,-.2],[-1.7,c],[1.7,c],[3,-.2],[4.2,-.55]],hex(c>-.12?'#a8956f':'#93815f'))}}else if(!this.inBridge((u+v)/2,1))sweep(bal,L,u,v,5,[[-3,-.95],[-1.6,-.2],[1.6,-.2],[3,-.95]],[st,st2,st])}
      for(const x of[-.755,.755]){sweep(g,L,a,b,2.5,[[x-.035,-.15],[x-.035,0]],rust);sweep(g,L,a,b,2.5,[[x+.035,-.15],[x+.035,0]],rust);sweep(g,L,a,b,2.5,[[x-.035,0],[x+.035,.001]],top)}
      const m=g.mesh('track',this.sc,this.solid);m.receiveShadows=true;
      const t=tie.mesh('ties',this.sc,this.wood),M=[],C=[];
      for(let s=a;s<b;s+=.62){const p=L.at(s),w=this.inBridge(s)?1.35:1,f=.7+R()*.3;M.push(...BABYLON.Matrix.Compose(V(w,1,1),BABYLON.Quaternion.FromEulerAngles(0,Math.atan2(p.tx,p.tz)+(R()-.5)*.02,0),V(p.x,p.y-.215,p.z)).asArray());C.push(.36*f,.28*f,.22*f,1)}
      this.inst(t,M,C);
      const ms=[m,t];if(side.p.length){const q=side.mesh('verge',this.sc,this.dirt());q.receiveShadows=true;ms.push(q)}if(bal.p.length){const q=bal.mesh('ballast',this.sc,this.stone);q.receiveShadows=true;ms.push(q)}
      const P=[],PM=[];for(let n=Math.ceil(a/45)*45;n<b;n+=45){if(this.part.electric||this.inT(n,8))continue;const s=this.poleAt(n),q=L.off(s,this.wlat(s)),p=L.at(s),y=this.inBridge(s,6)?p.y-1:this.h(q[0],q[2]);P.push(s);
        PM.push(...BABYLON.Matrix.Compose(V(1,1,1),BABYLON.Quaternion.FromEulerAngles(0,Math.atan2(p.tx,p.tz),0),V(q[0],y,q[2])).asArray())}
      if(P.length){const q=pole.mesh('poles',this.sc,this.post);this.inst(q,PM);ms.push(q)}
      this.groups.push({s:(a+b)/2,r:900,ms})}
    if(this.part.electric)return this.overhead();
    // wires
    const wires=[];const top2=this.top2=n=>{const s=this.poleAt(n),lat=this.wlat(s),q=L.off(s,lat),p=L.at(s),y=this.inBridge(s,6)?p.y-1:this.h(q[0],q[2]);return{q,p,y:y+6.8}};
    for(let s=45;s+45<L.len;s+=45){if(this.inT(s,8)||this.inT(s+45,8)||this.inT(s+22,8))continue;const a=top2(s),b=top2(s+45);
      for(const o of[-.85,.85]){const l=[];for(let i=0;i<=5;i++){const t=i/5,A=[a.q[0]+a.p.tz*o,a.q[2]-a.p.tx*o],B=[b.q[0]+b.p.tz*o,b.q[2]-b.p.tx*o];l.push(V(A[0]+(B[0]-A[0])*t,a.y+(b.y-a.y)*t-2.4*t*(1-t),A[1]+(B[1]-A[1])*t))}wires.push(l)}}
    const w=BABYLON.MeshBuilder.CreateLineSystem('wires',{lines:wires},this.sc);w.color=new BABYLON.Color3(.2,.2,.2);w.alpha=.55;w.isPickable=false;w.freezeWorldMatrix();
  }
  // poles stand every 45 metres, stepped along a little where that spot is a road or a stream
  // is this spot on another line's track, or closer to it than r metres?
  onRails(x,z,r){if(!this.railCells){const M=this.railCells=new Map();for(const T of this.steam||[])for(let i=0;i<T.L.n;i++){const X=T.L.x[i],Z=T.L.z[i],k=(X>>4)*65536+(Z>>4);let a=M.get(k);if(!a)M.set(k,a=[]);a.push(X,Z,i+1<T.L.n?T.L.x[i+1]:X,i+1<T.L.n?T.L.z[i+1]:Z)}}
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=this.railCells.get(((x>>4)+i)*65536+(z>>4)+j);if(a)for(let k=0;k<a.length;k+=4){const u=a[k+2]-a[k],v=a[k+3]-a[k+1],t=clamp(((x-a[k])*u+(z-a[k+1])*v)/(u*u+v*v||1),0,1);if((a[k]+u*t-x)**2+(a[k+1]+v*t-z)**2<r*r)return true}}return false}
  poleAt(n){const C=this.pk??=new Map();let v=C.get(n);if(v!==undefined)return v;v=n;let bc=1e9;for(const o of[0,3,-3,6,-6,9,-9,12,-12,15,-15,18,-18,21,-21]){const s=n+o;if(s<5||s>this.line.len-5||this.inT(s,8))continue;const q=this.line.off(s,this.wlat(s)),c=(this.s2(this.rd,q[0],q[2])<1?100:0)+(this.s2(this.cd,q[0],q[2])<8.5?60:0)+(this.onRails(q[0],q[2],2.2)?200:0)+Math.abs(o);if(c<bc){bc=c;v=s}}C.set(n,v);return v}
  dirt(){return this.verge??=(()=>{const m=this.mat('verge');new Surface(m,{a:this.tiles.earth,d:this.tiles.dapple,size:2.1,bump:1.1,shade:.9,dapple:.1});return m})()}
  // does a road run along here, close beside the car line?
  byRoad(s){const k=s/40|0,M=this.byR??=[];if(M[k]===undefined){let n=0;for(let i=-2;i<=2;i++)for(const l of[-11,-7,7,11]){const o=this.line.off(k*40+20+i*18,l);if(this.s2(this.rd,o[0],o[2])<4){n++;break}}M[k]=n>2}return M[k]}
  inStreet(s,p=0){const Q=this.part.streets;if(Q){for(const q of Q)if(s>q[0]-p&&s<q[1]+p)return true;return false}const q=this.part.street;return !!q&&s>q[0]-p&&s<q[1]+p}
  wlat(s){if(this.part.electric)return this.inStreet(s,20)?-12.6:this.twin(s)?-6.7:-3.1;if(this.inStreet(s,20))return-13;if(this.depots.some(q=>q.name==='San Jose'&&Math.abs(q.s-s)<64))return 11*(this.depots.find(q=>q.name==='San Jose').side<0?1:-1);return this.depots.some(q=>Math.abs(q.s-s)<62&&q.side<0)?this.twin(s)?9.4:5.6:-5.6} // which side the poles stand on
  inst(m,M,C){m.thinInstanceSetBuffer('matrix',new Float32Array(M),16,true);if(C)m.thinInstanceSetBuffer('color',new Float32Array(C),4,true);m.thinInstanceRefreshBoundingInfo(false);m.hasVertexAlpha=false}
  tunnel(){this.tubes=this.tuns.map(t=>this.bore(Math.max(0,t[0]),Math.min(this.line.len-.1,t[1])))}
  bore(a,b){const L=this.line,g=new Geo(),wood=hex('#5a4633'),rock=hex('#4b443c');
    const arch=[[-2.7,-1],[-2.7,3.4]];for(let i=1;i<8;i++){const t=Math.PI*(1-i/8);arch.push([2.7*Math.cos(t),3.4+2.3*Math.sin(t)])}arch.push([2.7,3.4],[2.7,-1]);
    sweep(g,L,a,b,12,arch,rock,true);
    const tube=g.mesh('tunnel',this.sc,this.wall);
    const fr=new Geo().box(.3,4.3,.3,-2.45,1.2,0,wood).box(.3,4.3,.3,2.45,1.2,0,wood).box(3.2,.32,.3,0,5.35,0,wood);
    for(const x of[-1,1])fr.at(x*2.02,4.35,0,0,0,x*.72).box(.3,2.4,.3,0,0,0,wood).home();
    const m=fr.mesh('sets',this.sc,this.post),M=[],C=[],R=rng(3);
    for(let s=a+2;s<b-1;s+=4){const p=L.at(s),f=.75+R()*.4;M.push(...BABYLON.Matrix.RotationY(Math.atan2(p.tx,p.tz)).multiply(BABYLON.Matrix.Translation(p.x,p.y,p.z)).asArray());C.push(f,f,f,1)}this.inst(m,M,C);
    const f=new Geo(),wall=hex('#a39b8b'),trim=hex('#c2baa8'),earth=hex('#6d6a43');
    for(const[s,k]of[[a,1],[b,-1]]){if(s<1||s>L.len-2)continue;const p=L.at(s),ry=Math.atan2(p.tx*k,p.tz*k);f.at(p.x,p.y,p.z,0,ry,0);
      for(const x of[-1,1])f.box(2.4,2.8,2.6,x*10.8,.3,-.5,wall).box(7,11.4,1,x*6.2,4.6,0,wall).box(.7,6.9,1.3,x*3,2.4,0,trim);
      f.box(5.5,4.4,1,0,8.1,0,wall).box(6.7,.8,1.35,0,6.15,0,trim).box(20,.7,1.5,0,10.5,0,trim);
      for(const x of[-1,1]){const A=[];for(let i=0;i<=5;i++){const t=Math.PI/2*i/5;A.push([x*2.68*Math.cos(t),3.4+2.28*Math.sin(t),.1])}for(let i=0;i<5;i++)f.face([A[i],A[i+1],[x*3,6.1,.1]],trim,[0,0,-1]);f.face([A[0],[x*3,3.4,.1],[x*3,6.1,.1]],trim,[0,0,-1]);f.face([A[5],[0,6.1,.1],[x*3,6.1,.1]],trim,[0,0,-1])}
      f.box(19,.5,16,0,9.6,8,earth);f.box(18,.3,6,0,-.95,-2.6,hex('#857a62'));f.home()}
    const F=f.mesh('portals',this.sc,this.wall);F.freezeWorldMatrix();F.receiveShadows=true;return tube}
  creek(){this.water=new Creek(this);this.water.rocks()}
  ocean(){const lp=this.part.loop,m=BABYLON.MeshBuilder.CreateGround('sea',{width:150000,height:110000,subdivisions:40},this.sc);m.position.set(this.X1/2,this.part.sea,(lp?this.Z1-100:2800)-55000);m.material=this.water.ocean();m.isPickable=false;m.alphaIndex=0;m.freezeWorldMatrix();this.sea=m}
  atDepot(x,z,tight){return this.depots.some(q=>{const p=q.p??=this.line.at(q.s),dx=x-p.x,dz=z-p.z,al=Math.abs(dx*p.tx+dz*p.tz),la=(dx*p.tz-dz*p.tx)*q.side;return al<(tight?35:42)&&la>-12&&la<(tight?14:24)})}
  blot(out,x,z,r){ // soft shadow lying on the slope, stretched away from the sun
    const cx=x+r*.55,cz=z+r*.35,e=3,gx=(this.h(cx+e,cz)-this.h(cx-e,cz))/6,gz=(this.h(cx,cz+e)-this.h(cx,cz-e))/6,l=Math.hypot(gx,1,gz),q=new BABYLON.Quaternion();
    BABYLON.Quaternion.FromUnitVectorsToRef(V(0,1,0),V(-gx/l,1/l,-gz/l),q);out.push(...BABYLON.Matrix.Compose(V(r*1.25,1,r),q,V(cx,this.h(cx,cz)+.16,cz)).asArray())}
  label(text,w,h,bg,fg,font){const K=World.lettering??=new Map(),k=[text,w,h,bg,fg,font].join('|'),had=K.get(k);if(had)return this.mat('m'+text,{backFaceCulling:true,zOffset:-3,zOffsetUnits:-8,diffuseTexture:had,emissiveColor:new BABYLON.Color3(.12,.12,.12)});const t=new BABYLON.DynamicTexture('t'+text,{width:1024,height:Math.round(1024*h/w)},this.sc,true),H=Math.round(1024*h/w),x=t.getContext();x.fillStyle=bg;x.fillRect(0,0,1024,H);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
    let z=H*.72;do{x.font=`700 ${z}px ${font||'Georgia,serif'}`;z*=.94}while(x.measureText(text).width>940);x.fillText(text,512,H*.53);t.update();t.anisotropicFilteringLevel=8;return this.mat('m'+text,{backFaceCulling:true,zOffset:-3,zOffsetUnits:-8,diffuseTexture:t,emissiveColor:new BABYLON.Color3(.12,.12,.12)})}
  skyLight(){const q=this.skyM,v=n=>q.setVector3(n[0],V(...n[1])),s=SKY;[['sunV',s.sun],['moonV',s.moon],['hor',s.hor],['low',s.low],['mid',s.mid],['top',s.top],['clA',s.cl],['clB',s.cs]].forEach(v);q.setFloat('t',SURF.t);q.setFloat('night',s.night);q.setFloat('turn',s.turn());q.setFloat('full',s.full);q.setFloat('cover',[.53,.56,.55,.45][s.season])}
  towns(){const L=this.line,R=rng(12),yel=hex('#d8b25a'),brn=hex('#6a4327'),roof=hex('#6b5a4c'),plank=hex('#9a8360'),dark=hex('#2b2f31');
    for(const q of this.depots){if(this.part.electric){this.carStop(q);continue}const p=L.at(q.s),k=q.side,ry=Math.atan2(p.tx,p.tz),g=new Geo(),small=this.part.small.includes(q.name),l=small?6:q.name==='Los Gatos'?26:17;
      if(!small)sweep(g,L,q.s-34,q.s+34,4,[[k*2.05,-.8],[k*2.05,.12],[k*5.4,.12],[k*5.4,-.8]],[brn,plank,brn]);
      if(!small)for(const e of[-1,1]){const u=q.s+e*34,t=L.at(u),A=[[2.05,-.8],[2.05,.12],[5.4,.12],[5.4,-.8]].map(([a,b])=>{const v=L.off(u,k*a);return[v[0],t.y+b,v[2]]});g.face(A,brn,[t.tx*e,0,t.tz*e])}
      g.at(p.x,p.y,p.z,0,ry,0);const X=k*9;
      const f=new Skin(),r=new Skin(),Q=this.skin.cells;f.m=r.m=g.m;const sd=k*Math.PI/2,rc=hex('#7a6552');
      if(small&&BARE.has(q.name)||q.name==='San Jose'){}else if(q.name==='Call of the Wild'){const lg=hex('#7a573a'),l2=hex('#8d6a49');for(let i=0;i<9;i++){g.cyl(.125,.125,l,X-k*3.5,.12+i*.235,0,'z',i%2?lg:l2,8);if(i<4)g.cyl(.12,.12,l,X-k*.5,.12+i*.235,0,'z',i%2?lg:l2,8);for(const e of[-1,1])g.cyl(.12,.12,3.3,X-k*2,.24+i*.235,e*(l/2-.15),'x',i%2?l2:lg,8)}for(const e of[-1,1])g.cyl(.13,.13,2.1,X-k*.5,1.05,e*(l/2-.15),'y',lg,8);r.pitch(4.4,1.2,l+1.4,X-k*2,1.88,0,rc)}
      else if(small){f.wall(Q.ev,X-k*3.5,0,-sd).wall(Q.ev,X-k*.5,0,sd);for(const e of[-1,1])f.wall(Q.ev,X-k*2,e*l/2,e>0?0:Math.PI,3);r.pitch(4.4,1.2,l+1.4,X-k*2,1.88,0,rc)}
      else{const F=Q['dl'+l];f.wall(F,X-k*3,0,-sd).wall(F,X+k*3,0,sd);for(const e of[-1,1])f.wall(Q.de,X,e*l/2,e>0?0:Math.PI,6,2.34);
        f.wall(Q.db,X-k*3.9,0,-sd,3.2,0,undefined,2.84);for(const e of[-1,1])f.wall(Q.de2,X-k*3.05,e*1.6,e>0?0:Math.PI,1.7,0,undefined,2.84);
        const sl=.78,ey=3.5-1.85*sl+.1;r.pitch(9.7,4.85*sl,l+2.4,X,ey,0,rc);for(const e of[-1,1]){for(const h of[-1,1]){const L2=Math.hypot(4.85,4.85*sl);g.m=null;const M0=f.m,Z=e*(l/2+1.26);g.m=BABYLON.Matrix.RotationYawPitchRoll(0,0,-h*Math.atan(sl)).multiply(BABYLON.Matrix.Translation(X+h*2.42,ey+2.42*sl-.1,Z)).multiply(M0);g.box(L2,.28,.09,0,0,0,[.86,.8,.64]);g.m=M0}
          g.box(.09,1.2,.09,X,ey+4.85*sl+.45,e*(l/2+1.2),[.86,.8,.64]).box(.2,.2,.2,X,ey+4.85*sl+.35,e*(l/2+1.2),brn).box(1.5,.12,.08,X,ey+4.85*sl-1.1,e*(l/2+1.2),[.86,.8,.64])}for(const h of[-1,1])g.box(.06,.2,l+2.4,X+h*4.89,ey-.05,0,brn);g.box(.7,2,.7,X,6.1,l*.22,hex('#8b4a36')).box(.86,.14,.86,X,7.1,l*.22,hex('#6d3a2b'));
        // each awning brace is one slanted timber from a post on the wall up to the eave, set between the doors and windows
        for(const h of[-1,1])for(const o of l>20?[3.85,6.35,8.4,11.3,12.8]:[3.85,6.74,8.3])for(const e of[-1,1]){const M0=g.m;g.box(.1,1.95,.13,X+h*3.05,2.4,e*o,brn);g.m=BABYLON.Matrix.RotationYawPitchRoll(0,0,h*Math.atan2(.93,1.32)).multiply(BABYLON.Matrix.Translation(X+h*3.72,1.99,e*o)).multiply(M0);g.box(1.63,.12,.11,0,0,0,brn);g.m=M0}
        // slatted benches, set out along the platform as it curves; anyone sitting takes a place on one of these
        const seat=hex('#a87a4c'),iron=hex('#33363a');q.benches=[-22,22].map(z=>{const u=L.off(q.s+z,k*4.55),t=L.at(q.s+z);return{x:u[0],y:t.y+.12,z:u[2],ry:Math.atan2(-t.tz*k,t.tx*k)}});for(const b of q.benches){const M0=g.m;g.at(b.x,b.y,b.z,0,b.ry,0);
          for(let i=0;i<5;i++)g.box(2.1,.03,.075,0,.445,-.19+i*.1,seat);for(let i=0;i<4;i++)g.box(2.1,.075,.028,0,.56+i*.115,-.262-i*.02,seat);
          for(const e of[-.95,0,.95])g.box(.05,.43,.05,e,.215,.19,iron).box(.05,.43,.05,e,.215,-.21,iron).box(.05,.04,.5,e,.41,-.01,iron).box(.045,.56,.035,e,.7,-.3,iron).box(.05,.035,.44,e,.66,-.03,iron).box(.04,.24,.04,e,.54,.17,iron);g.m=M0}}
      for(const[S,n,t]of[[f,'depotwalls',this.front],[r,'depotroof',this.shingle]])if(S.p.length)S.home().mesh(n,this.sc,t).freezeWorldMatrix();
      const m=g.p.length&&g.home().mesh('depot',this.sc,this.wood);m&&m.freezeWorldMatrix();
      const mt=this.label(q.name,3.6,.62,'#f3ecd8','#1d1a16');const al=small?0:l/2+5;
      for(const e of small?[0]:[-1,1]){const s=q.s+e*al;const pp=L.at(s),b=L.off(s,k*(small?4:4.9),2.7);
        for(const f of[0,Math.PI]){const n=BABYLON.MeshBuilder.CreatePlane('sign',{width:3.6,height:.62},this.sc);n.material=mt;n.position.set(...b);n.rotation.y=Math.atan2(pp.tx,pp.tz)+f+k*.0;n.translate(BABYLON.Axis.Z,-.09,BABYLON.Space.LOCAL);n.isPickable=false;n.freezeWorldMatrix()}
        if(!small){const zz=e*(l/2+.07),gn=BABYLON.MeshBuilder.CreatePlane('sign',{width:2.7,height:.465},this.sc);gn.material=mt;const c=Math.cos(ry),sn=Math.sin(ry);gn.position.set(p.x+X*c+zz*sn,p.y+3.42,p.z-X*sn+zz*c);gn.rotation.y=ry+(e>0?Math.PI:0);gn.isPickable=false;gn.freezeWorldMatrix()}
        const o=new Geo().at(...L.off(s,k*(small?4:4.9),0),0,Math.atan2(pp.tx,pp.tz),0).box(.14,3.1,.14,-1.6,1.2,0,brn).box(.14,3.1,.14,1.6,1.2,0,brn).home().mesh('posts',this.sc,this.post);o.freezeWorldMatrix()}
      if(this.part.tanks.includes(q.name))(this.tanks??=[]).push(new WaterTank(this,q))}
    this.noTree=[];this.stops1923();
    const walls=['#f1ead9','#e2cfa2','#c4d0bf','#aebdc8','#d9b195','#f4f0e6','#b9a77f','#9fae94','#c98f6d'].map(hex),roofs=['#7d6f64','#8a5f4a','#6b7270','#77694f'].map(hex),kinds=[],Q=this.skin.cells;
    for(const v of[0,1,2]){const g=new Geo(),f=new Skin(),r=new Skin(),w=[.93,.9,.82],W=[6.5,7.5,9][v],D=[9,8,11][v],h=[3.6,5.8,3.8][v],pr=2.7;
      f.wall(Q['hf'+v],0,D/2,0,W,pr).wall(Q['hb'+v],0,-D/2,Math.PI,W,pr).wall(Q['hs'+v],W/2,0,Math.PI/2).wall(Q['hs'+v],-W/2,0,-Math.PI/2);
      const ov=.55,sl=pr/(W/2),y=h-ov*sl+.06;r.pitch(W+2*ov,pr+ov*sl,D+1.1,0,y,0,[1,1,1]);
      for(const e of[-1,1])for(const q of[-1,1]){const L2=Math.hypot(W/2+ov,pr+ov*sl);g.at(e*(W/2+ov)/2,y+(pr+ov*sl)/2-.09,q*(D/2+.6),0,0,-e*Math.atan2(pr,W/2)).box(L2,.24,.07,0,0,0,w).home()}
      const pw=v===2?W-.4:W*.8,ph=2.75;r.quad([[-pw/2-.2,ph-.1,D/2+2.35],[pw/2+.2,ph-.1,D/2+2.35],[pw/2+.2,ph+.55,D/2],[-pw/2-.2,ph+.55,D/2]],[[pw/2.4,.95],[0,.95],[0,0],[pw/2.4,0]],[0,.96,.27],[.92,.92,.92]);
      g.box(pw+.3,.22,.12,0,ph-.24,D/2+2.2,w).box(pw,.16,2.2,0,.12,D/2+1.1,hex('#9b8a70')).box(pw,.5,.08,0,-.2,D/2+2.16,hex('#7d6f58')).box(1.6,.18,.4,0,-.14,D/2+2.4,hex('#8f7d63'));
      const np=v===2?5:4;for(let i=0;i<np;i++){const x=-pw/2+.1+i*(pw-.2)/(np-1);g.box(.13,ph-.3,.13,x,.2+(ph-.3)/2,D/2+2.1,w);for(const e of[-1,1])if((i||e>0)&&(i<np-1||e<0))g.at(x+e*.2,ph-.5,D/2+2.12,0,0,e*.78).box(.42,.07,.06,0,0,0,w).home()}
      for(let i=0;i<np-1;i++){const x0=-pw/2+.1+i*(pw-.2)/(np-1),x1=x0+(pw-.2)/(np-1);if(Math.abs((x0+x1)/2)<.7||(np===4&&i===1))continue;g.box(x1-x0,.07,.07,(x0+x1)/2,1,D/2+2.1,w);for(let x=x0+.16;x<x1-.08;x+=.17)g.box(.04,.72,.04,x,.62,D/2+2.1,w)}
      const br=hex('#94513b');g.box(.75,2,.6,W*.18,h+pr-.1,-1.5,br).box(.88,.16,.73,W*.18,h+pr+.82,-1.5,hex('#7d4230'));kinds.push([f,r,g])}
    {const f=new Skin(),r=new Skin(),g=new Geo(),w=[.8,.77,.7];f.wall(Q.bf,0,6.5,0,9,3.6).wall(Q.bf,0,-6.5,Math.PI,9,3.6).wall(Q.bs,4.5,0,Math.PI/2).wall(Q.bs,-4.5,0,-Math.PI/2);r.pitch(10,4,14,0,3.86,0,[1,1,1]);g.box(9.1,.12,.12,0,4.2,6.52,w);kinds.push([f,r,g])}
    const used=[];if(this.part.loop){if(this.part.key==='3')this.landmarks2(used,PARTS[1].meta.dx-this.d.dx,PARTS[1].meta.dz-this.d.dz);if(this.part.key==='U1')this.muni(PARTS[1].meta.dx-this.d.dx,PARTS[1].meta.dz-this.d.dz);if(this.part.key==='10'){this.landmarks(used,-this.d.dx,-this.d.dz);for(const[x,z,r]of[[1587,12003,32],[1690,11962,11],[1757,12906,19]])this.town_.claim(x-this.d.dx,z-this.d.dz,0,[r,Math.min(r,20)],'novitiate');this.street(used)}if(this.part.key==='U1'||this.part.key==='D1')this.unionYard(used);if(this.part.electric)this.steamSites(used);this.landmarks3(used)}else if(this.part===PARTS[0]){this.landmarks(used);this.street(used);this.landmarks3(used,'1')}else{this.landmarks2(used);this.landmarks3(used,'2')}
    this.houses0=used;this.plainKinds=kinds;this.town_.build()}
  landmarks(used,ox=0,oz=0){ // named buildings, placed from the 1919 map and drawn after photographs; sizes are estimates
    const Q=this.skin.cells,L=this.line,f=new Skin(),r=new Skin(),g=new Geo(),S=[],W=[.93,.9,.82],pos=(x,z,ry,y,R0=12)=>{used.push([x,z]);this.noTree.push([x,z,R0+5]);S.push([x,z,R0]);for(const G of[f,r,g])G.at(x,y,z,0,ry,0)},low=(x,z,a)=>Math.min(...[[-a,-a],[a,-a],[-a,a],[a,a],[0,0]].map(o=>this.h(x+o[0],z+o[1]))),mid=(x,z,a)=>[[-a,-a],[a,-a],[-a,a],[a,a],[0,0]].reduce((s,o)=>s+this.h(x+o[0],z+o[1])/5,0);
    const hall=(q,cx,cz,w,d,n,m,tint)=>{for(let i=0;i<n;i++)for(const e of[0,1])f.wall(q,cx+(i-(n-1)/2)*w/n,cz+(e?-1:1)*d/2,e*Math.PI,w/n,0,tint);for(let i=0;i<m;i++)for(const e of[-1,1])f.wall(q,cx+e*w/2,cz+(i-(m-1)/2)*d/m,e*Math.PI/2,d/m,0,tint)};
    // Sacred Heart Novitiate: four storeys under a mansard, wings either side of a south-facing court
    {const x=1587+ox,z=12003+oz,y=mid(x,z,18);pos(x,z,Math.PI-.12,y,30);for(const e of[-1,1]){used.push([x+e*18,z],[x+e*18,z-14]);this.noTree.push([x+e*18,z-12,24])}hall(Q.nv,0,0,36,13,3,1);for(const e of[-1,1])hall(Q.nv,e*22,8,11,30,1,3);
      for(const e of[-1,1]){r.pitch(12,1.8,31,e*22,13.5,8,hex('#6b6a68'),5);g.box(11.8,.4,30.8,e*22,13.5,8,[.84,.8,.7])}g.box(37,.45,14,0,13.55,0,[.84,.8,.7]);
      const M=f.m;f.m=BABYLON.Matrix.Translation(0,13.75,0).multiply(M);for(let i=0;i<3;i++)for(const e of[0,1])f.wall(Q.nm,(i-1)*11.4,(e?-1:1)*5.9,e*Math.PI,11.4);for(const e of[-1,1])f.wall(Q.nm,e*17.1,0,e*Math.PI/2,11.8);f.m=M; // mansard storey
      g.box(35,.3,12.6,0,16.7,0,[.8,.76,.66]);r.pitch(12,1.2,34,0,16.8,0,hex('#5c5c5c'),5);
      for(const c of[-10,10])g.box(1,2.4,1,c,18.4,0,hex('#8d5a45'));g.box(4,2.6,4,0,18.6,0,[.85,.81,.71]).box(4.6,.25,4.6,0,20,0,[.8,.76,.66]).cone(3,2.4,0,20.1,0,hex('#5c5c5c'),hex('#4c4c4c'),4,.785).box(.12,2.4,.12,0,23.4,0,W).box(1.1,.12,.12,0,23.9,0,W);
      for(let v=0;v<3;v++)for(const e of[-1,1])g.box(9.6,.18,2.2,e*22,3.2+v*3.35,24.1,W);for(const e of[-1,1])for(const q of[-4.6,-1.5,1.5,4.6])g.box(.22,10,.22,e*22+q,4.9,25,W)}
    // the Novitiate's cement winery of 1893, hip roof and vented tower
    {const x=1690+ox,z=11962+oz,y=low(x,z,8)+1;pos(x,z,Math.PI-.5,y,13);hall(Q.wn,0,0,14.2,14,1,1);g.box(15.3,.35,15.1,0,10.05,0,[.72,.68,.6]);r.pitch(15.6,3,15.2,0,10.2,0,hex('#77706a'),6.6);g.box(3.2,2.9,3.2,0,13.9,0,[.68,.64,.56]);for(const e of[-1,1])for(let i=0;i<8;i++)g.box(2.4,.06,.1,0,12.9+i*.28,e*1.63,[.45,.41,.35]).box(.1,.06,2.4,e*1.63,12.9+i*.28,0,[.45,.41,.35]);g.cone(3,1.5,0,15.35,0,hex('#77706a'),hex('#6a645e'),4,.785)}
    // Forbes Mill: the stone annex of 1880, 73 by 32 feet and two storeys, from the measured drawings of 1979 (HABS CA-2062); behind it the one storey
    // of the old mill, 54 by 73 feet, that stood from 1915 to 1929 (place and size: Sanborn map of 1908). Its height and flat roof are guesses.
    {const A=-.456,x=1766+ox,z=12911+oz,sn=Math.sin(A),cs=Math.cos(A),at=(u,v)=>[x+u*cs+v*sn,z-u*sn+v*cs],y=Math.min(...[-8,0,8].map(v=>this.h(...at(6,v))))+.1,L2=22.33,W2=9.73,wood=hex('#6b5a47'),rock=[.5,.47,.42];pos(x,z,A,y,15);
      f.wall(Q.fm,W2/2,0,Math.PI/2,L2);for(const v of[-1,1]){f.wall(Q.fn,-W2/2,v*L2/4,-Math.PI/2,L2/2);f.wall(Q.fn,0,v*L2/2,v>0?0:Math.PI,W2,.75)}
      r.pitch(W2+.7,.8,L2+.6,0,6.93,0,hex('#77706a'));for(const e of[-1,1])for(let i=0;i<24;i++)g.box(.3,.16,.09,e*(W2/2+.14),6.85,-L2/2+.4+i*.93,wood);
      const mx=-W2/2-11.1,mz=-L2/2+8.2,T=3.7,M=at(mx,mz);for(const v of[-1,1])f.wall(Q.fm,mx,mz+v*8.2,v>0?0:Math.PI,22.2,0,[1,1,1],T);for(const v of[-1,1])f.wall(Q.fn,mx-11.1,mz+v*4.1,-Math.PI/2,8.2,0,[1,1,1],T);
      g.box(22.5,.22,16.7,mx,T+.02,mz,[.3,.28,.26]);for(const v of[-1,1])g.box(22.5,.3,.5,mx,T+.2,mz+v*8.1,rock);g.box(.5,.3,16.7,mx-11,T+.2,mz,rock);
      this.noTree.push([M[0],M[1],19]);S.push([M[0],M[1],14])}
    // Hotel Lyndon, across the street from the Los Gatos depot
    {const q=this.depots.find(e=>e.name==='Los Gatos'),k=1,H=q.s-LYNDON[0],p=L.at(H),c=L.off(H,LYNDON[1]),fr=L.off(H,LYNDON[1]-9),y=Math.max(this.h(fr[0],fr[2]),mid(c[0],c[2],6))+.1,ry=Math.atan2(p.tx,p.tz)-k*Math.PI/2,red=hex('#94452f');pos(c[0],c[2],ry,y,18);(this.hotels??=[]).push({name:'HOTEL LYNDON',x:c[0],y,z:c[2],ry,w:54,d:13});for(const e of[-20,20]){const u=L.off(H+e,LYNDON[1]);used.push([u[0],u[2]]);S.push([u[0],u[2],14])}
      for(const e of[-1,1]){f.wall(Q.hl,e*11.25,6,0,13);f.wall(Q.hl,e*22.2,7.2,0,9);f.wall(Q.hl,e*17.75,6.6,-e*Math.PI/2,1.2)}f.wall(Q.hc,0,7.2,0,9.5,3.9);for(let i=0;i<4;i++)f.wall(Q.hl,(i-1.5)*13.35,-6,Math.PI,13.35);for(const e of[-1,1])f.wall(Q.hl,e*26.7,.6,e*Math.PI/2,13);
      for(const e of[-1,1])f.wall(Q.hl,e*4.75,6.6,e*Math.PI/2,1.2);for(let u=-36;u<=40;u+=9)for(let v=16;v<41;v+=8){const o=L.off(H+u,k*v);this.noTree.push([o[0],o[2],8])}for(const e of[-20,0,20]){const u=L.off(H+e,LYNDON[1]);this.noTree.push([u[0],u[2],17])}
      const M=f.m,tu=(G,x0,z0,a)=>{G.m=BABYLON.Matrix.RotationY(a).multiply(BABYLON.Matrix.Translation(x0,0,z0)).multiply(M)};tu(r,0,0,Math.PI/2);r.pitch(14,4.1,54.6,0,7.25,0,red,6);r.m=M;r.pitch(10.9,4.5,12.4,0,7.12,1.6,red);for(const e of[-1,1])r.pitch(9.8,3.6,10,e*22.2,7.22,3.4,red,4);
      for(const x of[-14.5,-11.6,-8.7,8.7,11.6,14.5]){g.box(1,.9,1.6,x,8.7,4.1,W);g.cone(.95,.7,x,9.1,4.3,red,red,4,.785)}g.box(54.2,.24,.35,0,7.3,6.4,W);
      const T=[26.2,7.2];for(let i=0;i<10;i++){const a=i*.6283;g.box(.1,.1,.1,T[0],0,T[1],W)}g.cyl(1.75,1.75,8.6,T[0],4,T[1],'y',[.95,.93,.87],14).cyl(2.1,2.1,.25,T[0],8.35,T[1],'y',W,14).cone(2.25,2.7,T[0],8.45,T[1],red,red,14);for(let i=0;i<7;i++){const a=-.9+i*.55;g.at(0,0,0);g.m=BABYLON.Matrix.RotationY(a).multiply(BABYLON.Matrix.Translation(T[0]+Math.sin(a)*1.72,0,T[1]+Math.cos(a)*1.72)).multiply(M);for(const h of[1.8,5.4])g.box(.85,1.75,.09,0,h,0,W).box(.62,1.5,.12,0,h,0,[.13,.16,.17])}g.m=M;
      g.box(.16,17,.16,-19,8.5,12.5,W).box(2.6,1.5,.04,-17.6,15.8,12.5,hex('#a8423c')).box(1.1,.8,.06,-18.35,16.15,12.5,hex('#2f3f66'));
      for(const x of[-17,-7.5,7.5,17])this.palm(g,x,10.8,5.5+Math.abs(x)*.12)}
    // stores and hotels beside the smaller stations
    const beside=(name,ds,side,lat,cell,w,d,h,o={})=>{const q=this.depots.find(e=>e.name===name);if(!q)return 1;const k=q.side*side,s=q.s+ds,p=L.at(s),c=L.off(s,k*(lat+d/2)),fr=L.off(s,k*lat);if(this.s2(this.cd,c[0],c[2])<9)return 0;const y=this.h(fr[0],fr[2])+.15,ry=Math.atan2(p.tx,p.tz)-k*Math.PI/2;pos(c[0],c[2],ry,y,8);if(o.porch||o.balcony)(this.fronts??=[]).push({x:c[0],z:c[2],ry,y,d,kind:o.porch?'store':'hotel'});
      f.wall(Q[cell],0,d/2,0,w,o.gable||0,o.c);for(const e of[-1,1])f.wall(Q.sw,e*(w/2-(o.gable?0:.2)),0,e*Math.PI/2,d,0,o.t||[.9,.88,.8],h);f.wall(Q.sw,0,-d/2,Math.PI,w,0,o.t||[.9,.88,.8],h);
      if(o.gable){r.pitch(w+1.2,o.gable+.42,d+1.2,0,h-.4,0,hex('#6f645a'));for(const e of[-1])f.quad([[-w/2,h,-d/2],[w/2,h,-d/2],[0,h+o.gable,-d/2]],[[0,0],[0,0],[0,0]],[0,0,-1],[.5,.4,.3])}else r.quad([[-w/2,h-.9,-d/2],[w/2,h-.9,-d/2],[w/2,h-.3,d/2],[-w/2,h-.3,d/2]],[[0,0],[4,0],[4,4],[0,4]],[0,1,0],hex('#8a8178'));
      if(o.porch){const c2=hex('#8f8579');r.quad([[-w/2,3.5,d/2+.05],[w/2,3.5,d/2+.05],[w/2,2.9,d/2+2.6],[-w/2,2.9,d/2+2.6]],[[0,0],[w/2.4,0],[w/2.4,1.1],[0,1.1]],[0,.97,.24],c2);for(let i=0;i<5;i++)g.box(.14,2.9,.14,-w/2+.1+i*(w-.2)/4,1.45,d/2+2.45,W);g.box(w,.16,2.7,0,.05,d/2+1.35,hex('#9b8a70'))}
      if(o.balcony){g.box(4.4,.14,1.5,0,3.7,d/2+.75,W);for(const x of[-2.1,0,2.1])g.box(.12,.95,.12,x,4.2,d/2+1.42,W).box(.14,3.7,.14,x===0?9e3:x,1.85,d/2+1.42,W);g.box(4.4,.08,.08,0,4.7,d/2+1.42,W);for(let x=-2;x<2.1;x+=.2)g.box(.05,.8,.05,x,4.2,d/2+1.42,W)}return 1};
    beside('Alma',34,-1,17,'al',11,14,5.2,{porch:1})||beside('Alma',52,1,20,'al',11,14,5.2,{porch:1});
    // Wrights: hotel and store across the creek by the tunnel, with an open yard to the track (photographs of 1905 and about 1910)
    beside('Wrights',148,-1,21,'wh',13,7.5,7.6,{balcony:1});beside('Wrights',129,-1,20,'ws',11,13,4.6,{porch:1});{const q=this.depots.find(e=>e.name==='Wrights');if(q)for(const u of[120,134,148])for(const v of[8,17]){const o=L.off(q.s+u,-v);this.noTree.push([o[0],o[2],9])}}
    beside('Laurel',-30,1,17,'ls',9,12,6.2,{gable:3.2,t:[.62,.48,.36]})||beside('Laurel',-30,-1,17,'ls',9,12,6.2,{gable:3.2,t:[.62,.48,.36]});
    const B=[];for(const c of S)this.blot(B,c[0],c[1],c[2]*.8);this.shadeInst(B);
    const m1=f.home().mesh('landwalls',this.sc,this.front),m2=r.home().mesh('landroofs',this.sc,this.shingle),m3=g.home().mesh('landtrim',this.sc,this.wood);for(const m of[m1,m2,m3])m.freezeWorldMatrix()}
  palm(g,x,z,h){const M=g.m,b=hex('#7b6a55'),c=[hex('#5d7436'),hex('#7c8f45')];g.cyl(.42,.33,h,x,h/2,z,'y',b,9,false);for(let i=0;i<30;i++){const a=i*2.4,el=1.15-i/30*1.75,L2=2.9+(i%3)*.3;let p=[x,h,z],w=.05;for(let j=0;j<4;j++){const e=el-j*.42,st=L2/4,n=[p[0]+Math.cos(a)*Math.cos(e)*st,p[1]+Math.sin(e)*st,p[2]+Math.sin(a)*Math.cos(e)*st],w2=[.42,.5,.38,.04][j],s=[-Math.sin(a),0,Math.cos(a)];
      for(const q of[-1,1])g.face([p,n,[n[0]+s[0]*w2*q,n[1]-w2*.45,n[2]+s[2]*w2*q],[p[0]+s[0]*w*q,p[1]-w*.45,p[2]+s[2]*w*q]],mix(c[0],c[1],(i%5)/5),[0,1,.01]);p=n;w=w2}}g.m=M}
  street(used){ // the stores of Los Gatos, in rows where the Sanborn map of 1908 has them
    const T=this.town_,X0=this.d.dx||0,Z0=this.d.dz||0,f=new Skin(),r=new Skin(),g=new Geo(),Q=this.skin.cells,S=[];let n=0;
    for(const[x0,z0,x1,z1,e,from,to]of LGROWS){const l=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/l,tz=(z1-z0)/l,nx=tz*e,nz=-tx*e;for(let u=from+4.15;u<=to-4.1;u+=8.3){const at=v=>[x0-X0+tx*u+nx*v,0,z0-Z0+tz*u+nz*v],ay=Math.atan2(-nx,-nz),go=[0,1,2,3,4,6].find(v=>{const m=at(17.3+v),C=Math.cos(ay),D=Math.sin(ay);return[[-4,-7],[4,-7],[-4,7],[4,7],[0,7],[0,-7],[-4,0],[4,0]].every(o=>{const x=m[0]+o[0]*C+o[1]*D,z=m[2]-o[0]*D+o[1]*C;return x>9&&z>9&&x<this.X1-9&&z<this.Z1-9&&!T.onRoad(x,z,null,-1)&&this.s2(this.td,x,z)>4.5&&this.s2(this.cd,x,z)>14})&&T.free(m[0],m[2],ay,[3.85,7])});if(go===undefined)continue;const c=at(17.3+go),fr=at(10.3+go);
      const y=this.h(fr[0],fr[2]);if(Math.abs(this.h(c[0],c[2])-y)>4)continue;n++;for(const v of[5,12,19]){const o=at(v);this.noTree.push([o[0],o[2],8])}const ry=ay,k=0,lot={x:c[0],z:c[2],ry:ry-k*Math.PI/2,size:2};(this.lotRow??=[]).push(lot);SHOPS.assign(this,this.lotRow);const v=lot.v-7;used.push([c[0],c[2]]);S.push(c);this.town_.claim(c[0],c[2],ry-k*Math.PI/2,[3.85,7.1]);
      for(const G of[f,r,g])G.at(c[0],y+.15,c[2],0,ry-k*Math.PI/2,0);
      const wood=v===3,sd=wood?Q.sw:v?Q.sp:Q.sb,tint=lot.c,H=7.7;SHOPS.face(f,Q,lot);for(const e of[-1,1])f.wall(sd,e*4,0,e*Math.PI/2,14,0,tint);f.wall(sd,0,-7,Math.PI,8,0,tint);
      r.quad([[-4,H-.6,-7],[4,H-.6,-7],[4,H-.4,7],[-4,H-.4,7]],[[0,0],[3,0],[3,5],[0,5]],[0,1,0],[.35,.33,.31]);
      const tr=v===1?hex('#7a3b2a'):[.88,.85,.76];g.box(8.2,.3,.6,0,H-.1,7.15,tr).box(8.1,.2,.4,0,H-.38,7.1,tr).box(8.05,.16,.3,0,4.35,7.08,tr);
      g.box(8.3,.14,3.2,0,.02,8.6,hex('#a39a89'));
      SHOPS.trim(g,lot);
      if(n%3===0){for(const e of[-3.9,3.9])g.box(.12,2.6,.12,e,1.3,9.9,hex('#4a3a2a'));g.box(7.9,.1,.1,0,1.05,9.9,hex('#5a4632'))}}}
    if(!n)return;f.home().mesh('shops',this.sc,this.front).freezeWorldMatrix();r.home().mesh('shoproofs',this.sc,this.shingle).freezeWorldMatrix();g.home().mesh('shoptrim',this.sc,this.wood).freezeWorldMatrix();const B=[];for(const c of S)this.blot(B,c[0],c[2],8);this.shadeInst(B)}
  // fair-weather clouds: layers of noise on a flat ceiling far overhead, brighter where the sun gets in, drifting with the wind
  sky(){World.cloud??=tile(this.sc,'cloud',512,1,(u,v)=>{const a=fbm(u,v,5,6,300),b=1-Math.abs(fbm(u,v,7,5,411)*2-1);return[a,clamp((a*.72+b*.28-.24)*1.55,0,1)]});
    const m=BABYLON.MeshBuilder.CreateSphere('sky',{diameter:136000,segments:24,sideOrientation:BABYLON.Mesh.BACKSIDE},this.sc),q=this.skyM=new BABYLON.ShaderMaterial('sky',this.sc,'sky',{attributes:['position'],uniforms:['worldViewProjection','sunV','moonV','hor','low','mid','top','clA','clB','t','night','cover','turn','full'],samplers:['tex']});
    q.setTexture('tex',World.cloud);q.backFaceCulling=false;m.material=q;m.infiniteDistance=true;m.isPickable=false;m.applyFog=false;this.dome=m}
  cull(s,cam,far){for(const g of this.groups){const on=Math.abs(g.s-s)<(g.u?SURF.grass?120+300*SURF.grass:0:g.abs?g.r:g.r*SURF.reach)&&(!g.when||!!g.when[SKY.season]);if(g.on!==on){g.on=on;g.ms.forEach(m=>m.setEnabled(on))}}
    this.thrift(cam);this.flora.meadow(s);this.flora.update(cam,far);this.water.update(cam);this.town_.update(cam)}
}
SL.fn(World.prototype.horizon,function*(){const[W,Z]=this.part.farGrid,X1=this.X1-34,Z1=this.Z1-34,pos=[],nor=[],col=[],ix=[];for(let j=0;j<Z;j++){if(SL.due())yield;for(let i=0;i<W;i++){if(SL.due())yield;{const x=i*60-9000,z=j*60-9000,y=this.land(x,z),gx=(this.land(x+60,z)-this.land(x-60,z))/120,gz=(this.land(x,z+60)-this.land(x,z-60))/120,l=Math.hypot(gx,1,gz),inn=x>30&&z>30&&x<X1&&z<Z1,m=noise(x/90,z/90),c=this.tint(x,z,y,this.flora.beyond(x,z)[0],m);
      pos.push(x,inn?y-60:y-1.5,z);nor.push(-gx/l,1/l,-gz/l);col.push(...c,1-this.turf);if(i&&j&&!(x>90&&z>90&&x<X1&&z<Z1)){const k=j*W+i;ix.push(k-W-1,k-W,k,k-W-1,k,k-1)}}}}
    const m=new BABYLON.Mesh('horizon',this.sc),v=new BABYLON.VertexData();v.positions=pos;v.normals=nor;v.colors=col;v.indices=ix;if(World.lone())v.indices=World.halve(ix,W);World.squares(m,v,6);m.material=this.hills();m.isPickable=false;m.hasVertexAlpha=false;m.freezeWorldMatrix()});
SL.fn(World.prototype.mountains,function*(){ // the ranges beyond, on one coarse map shared by the whole loop: the bays, the coast hills and the Diablo Range
    const{W,H}=World.wide,[FW,FH]=this.part.farGrid,ax=-50000-this.at0[0],az=-72000-this.at0[1],R=62000,i0=Math.max(0,Math.ceil((-R-ax)/240)),i1=Math.min(W-1,Math.floor((this.X1+R-ax)/240)),j0=Math.max(0,Math.ceil((-R-az)/240)),j1=Math.min(H-1,Math.floor((this.Z1+R-az)/240)),w=i1-i0+1,h=j1-j0+1;
    const pos=new Float32Array(w*h*3),nor=new Float32Array(w*h*3),col=new Float32Array(w*h*4),Y=new Float32Array(w*h),ix=[],xe=(FW-2)*60-9000,ze=(FH-2)*60-9000,sea=hex('#4f7486');
    for(let j=0;j<h;j++){if(SL.due())yield;for(let i=0;i<w;i++){if(SL.due())yield;Y[j*w+i]=this.landWide((i+i0)*240+ax,(j+j0)*240+az);}}
    for(let j=0;j<h;j++){if(SL.due())yield;for(let i=0;i<w;i++){if(SL.due())yield;{const k=j*w+i,x=(i+i0)*240+ax,z=(j+j0)*240+az,y=Y[k],gx=(Y[j*w+Math.min(w-1,i+1)]-Y[j*w+Math.max(0,i-1)])/480,gz=(Y[Math.min(h-1,j+1)*w+i]-Y[Math.max(0,j-1)*w+i])/480,l=Math.hypot(gx,1,gz),m=noise(x/420,z/420),wet=y<.6,inn=x>-8700&&z>-8700&&x<xe-300&&z<ze-300;
      // woods hold to the coast side and the shaded slopes, grass and scattered oak to the dry inland ranges
      let c=sea;this.turf=0;if(!wet){const sl=Math.hypot(gx,gz),dry=clamp((x+this.at0[0]+.9*(z+this.at0[1])-6000)/16000,0,1),q=.75-dry*.95-gz/Math.max(sl,.05)*.3+(m-.5)*.9;c=this.tint(x,z,y,sl<.03?0:this.flora.wide(x,z)?.[0]??(q>.45?2:q>.1?5:q>-.12?1:0),m)}
      pos[k*3]=x;pos[k*3+1]=wet?this.part.sea!=null?-4:0:inn?y-90:y-3;pos[k*3+2]=z;nor[k*3]=-gx/l;nor[k*3+1]=1/l;nor[k*3+2]=-gz/l;col[k*4]=c[0];col[k*4+1]=c[1];col[k*4+2]=c[2];col[k*4+3]=1-this.turf;
      if(i&&j&&!(x>-8400&&z>-8400&&x<xe-300&&z<ze-300))ix.push(k-w-1,k-w,k,k-w-1,k,k-1)}}}
    const m=new BABYLON.Mesh('mountains',this.sc),v=new BABYLON.VertexData();v.positions=pos;v.normals=nor;v.colors=col;v.indices=ix;if(World.lone())v.indices=World.halve(ix,w);World.squares(m,v,8);m.material=this.hills();m.isPickable=false;m.hasVertexAlpha=false;m.freezeWorldMatrix()});
SL.fn(World.prototype.terrain,function*(){
    const{cell:c,nx,nz}=this.d,N=48,big=new Map(),lone=World.lone(),plain=new Map(),plainOf=K=>{let B=plain.get(K);if(!B)plain.set(K,B={pos:[],nor:[],col:[],sf:[],ix:[],n:0,ms:[]});return B};
    const mat=this.mat('ground');new Turf(mat);new Surface(mat,{ground:true,a:this.tiles.earth,b:this.tiles.rock,d:this.tiles.dapple,size:3.1,bump:1.7,shade:1});
    for(let cz=0;cz<nz-1;cz+=N){if(SL.due())yield;for(let cx=0;cx<nx-1;cx+=N){if(SL.due())yield;{
      const mx=(cx+N/2)*c,mz=(cz+N/2)*c;let dm=1e9;for(let i=0;i<this.line.n;i+=6){if(SL.due())yield;dm=Math.min(dm,Math.hypot(this.d.x[i]-mx,this.d.z[i]-mz));}
      let wet=false;for(let j=0;j<=N&&!wet;j+=2){if(SL.due())yield;for(let i=0;i<=N;i+=2){if(SL.due())yield;if(this.cd[Math.min(nz-1,cz+j)*nx+Math.min(nx-1,cx+i)]<14){wet=true;break}}}
      let paved=false;for(let j=0;j<=N&&!paved;j++){if(SL.due())yield;for(let i=0;i<=N;i++){if(SL.due())yield;if(this.rd[Math.min(nz-1,cz+j)*nx+Math.min(nx-1,cx+i)]<4){paved=true;break}}}
      let coast=false;if(this.part.loop&&this.part.sea!=null&&dm<1400){let lo=false,hi=false;for(let j=0;j<=N;j+=2){if(SL.due())yield;for(let i=0;i<=N;i+=2){if(SL.due())yield;this.H[Math.min(nz-1,cz+j)*nx+Math.min(nx-1,cx+i)]<.5?lo=true:hi=true;}}coast=lo&&hi}const lp=this.part.loop,k=dm<330||coast||(wet&&(!lp||dm<1300))||(paved&&dm<(lp?620:2600))?1:dm<800?2:dm<1700?4:8,M=N/k,W=M+3,pos=new Float32Array(W*W*3),nor=new Float32Array(W*W*3),col=new Float32Array(W*W*4),sf=new Float32Array(W*W*2),ix=[];
      for(let j=0;j<W;j++){if(SL.due())yield;for(let i=0;i<W;i++){if(SL.due())yield;{const a=clamp(i-1,0,M),b=clamp(j-1,0,M),X=Math.min(cx+a*k,nx-1),Z=Math.min(cz+b*k,nz-1),q=j*W+i,sk=a!==i-1||b!==j-1;
        const g=this.ground(X*c,Z*c,k>2),l=Math.hypot(g[3],1,g[4]);
        pos.set([X*c,this.H[Z*nx+X]-(sk?k===1&&this.part.through?.5:k*5:0),Z*c],q*3);nor.set([-g[3]/l,1/l,-g[4]/l],q*3);col.set([g[0],g[1],g[2],1-this.turf],q*4);sf.set([g[6],0],q*2);
        if(i<W-1&&j<W-1&&!(k===1&&!sk&&this.hole[Z*nx+X]))ix.push(q,q+1,q+W+1,q,q+W+1,q+W)}}}
      // the same piece with a quarter of the lines, a little lower so that roads stay on top: drawn instead when far away
      if(lone){const B=plainOf((cx/N>>2)*4096+(cz/N>>2)),st=Math.max(1,4/k),m=M/st,w=m+3,at=i=>i===0?0:i===m+2?W-1:1+(i-1)*st;if(coast)B.keep=true;const P=new Float32Array(w*w*3),Q=new Float32Array(w*w*3),C=new Float32Array(w*w*4),S=new Float32Array(w*w*2),I=[];
        for(let j=0;j<w;j++){if(SL.due())yield;for(let i=0;i<w;i++){if(SL.due())yield;{const q=at(j)*W+at(i),o=j*w+i,sk=!i||!j||i===w-1||j===w-1;for(let n=0;n<3;n++){if(SL.due())yield;{P[o*3+n]=pos[q*3+n];Q[o*3+n]=nor[q*3+n]}}P[o*3+1]-=sk?16:1.2;for(let n=0;n<4;n++){if(SL.due())yield;C[o*4+n]=col[q*4+n];}S[o*2]=sf[q*2];if(i<w-1&&j<w-1)I.push(o,o+1,o+w+1,o,o+w+1,o+w)}}}
        B.pos.push(P);B.nor.push(Q);B.col.push(C);B.sf.push(S);B.ix.push(I.map(q=>q+B.n));B.n+=w*w}
      if((lp||lone)&&k>1){const K=(cx/N>>2)*4096+(cz/N>>2);let B=big.get(K);if(!B)big.set(K,B={pos:[],nor:[],col:[],sf:[],ix:[],n:0});for(const[a,b]of[['pos',pos],['nor',nor],['col',col],['sf',sf]]){if(SL.due())yield;B[a].push(b);}B.ix.push(ix.map(q=>q+B.n));B.n+=W*W;continue}
      const m=new BABYLON.Mesh('land',this.sc),v=new BABYLON.VertexData();v.positions=pos;v.normals=nor;v.colors=col;v.indices=ix;v.applyToMesh(m);m.setVerticesData('surf',sf,false,2);
      m.material=mat;m.isPickable=false;m.freezeWorldMatrix();if(k===1)m.receiveShadows=true;if(lone)plainOf((cx/N>>2)*4096+(cz/N>>2)).ms.push(m)}}}
    // ground well away from the line is drawn in larger pieces
    const join=A=>{let n=0;for(const a of A)n+=a.length;const o=new Float32Array(n);n=0;for(const a of A){o.set(a,n);n+=a.length}return o};for(const[K,B]of big){if(SL.due())yield;{const m=new BABYLON.Mesh('land',this.sc),v=new BABYLON.VertexData();v.positions=join(B.pos);v.normals=join(B.nor);v.colors=join(B.col);v.indices=B.ix.flat();v.applyToMesh(m);m.setVerticesData('surf',join(B.sf),false,2);m.material=mat;m.isPickable=false;m.freezeWorldMatrix();if(lone)plainOf(K).ms.push(m)}}
    this.plain=[];for(const[K,B]of plain){if(SL.due())yield;{const p=join(B.pos),o={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,ms:B.ms,far:false};for(let i=0;i<p.length;i+=3){if(SL.due())yield;{o.x0=Math.min(o.x0,p[i]);o.x1=Math.max(o.x1,p[i]);o.z0=Math.min(o.z0,p[i+2]);o.z1=Math.max(o.z1,p[i+2])}}this.plain.push(o);if(B.keep||!B.ms.length)continue;
      const m=o.m=new BABYLON.Mesh('landfar',this.sc),v=new BABYLON.VertexData();v.positions=p;v.normals=join(B.nor);v.colors=join(B.col);v.indices=B.ix.flat();v.applyToMesh(m);m.setVerticesData('surf',join(B.sf),false,2);m.material=mat;m.isPickable=false;m.freezeWorldMatrix();m.setEnabled(false)}}});
SL.fn(World.prototype.beach,function*(){const H=this.H,{nx,nz}=this.d,E=[];for(let j=4;j<nz-4;j++){if(SL.due())yield;for(let i=4;i<nx-4;i++){if(SL.due())yield;{const k=j*nx+i;if(H[k]>9||this.td[k]<15||this.cd[k]<16)continue;let lo=H[k]<.5,hi=!lo;for(const d of[4,-4,4*nx,-4*nx,3*nx+3,3*nx-3,-3*nx+3,-3*nx-3]){if(SL.due())yield;H[k+d]<.5?lo=true:hi=true;}if(lo&&hi)E.push(k)}}}
    const T=new Float32Array(E.length);for(let n=0;n<4;n++){if(SL.due())yield;{for(let q=0;q<E.length;q++){if(SL.due())yield;{const k=E[q];let s=0;for(let b=-2;b<=2;b++){if(SL.due())yield;for(let a=-2;a<=2;a++){if(SL.due())yield;s+=H[k+b*nx+a];}}T[q]=s/25}}for(let q=0;q<E.length;q++){if(SL.due())yield;H[E[q]]=T[q]}}}});
SL.fn(World.prototype.track,function*(){
    const L=this.line,S=200,R=rng(8),st=hex('#6f6a63'),st2=hex('#857e72'),rust=hex('#6d4a35'),top=hex('#c4c6c8');
    const tie=new Geo().box(2.6,.17,.24,0,0,0,[1,1,1]);
    const pole=new Geo().cyl(.15,.1,7.6,0,3.3,0,'y',hex('#5b4735'),6).box(2,.12,.12,0,6.6,0,hex('#5b4735'));for(const x of[-.85,-.4,.4,.85]){if(SL.due())yield;pole.cyl(.05,.05,.14,x,6.73,0,'y',hex('#9fc9b8'),5);}
    for(let a=0;a<L.len;a+=S){if(SL.due())yield;{const b=Math.min(a+S,L.len-.1),g=new Geo(),bal=new Geo(),side=new Geo();
      for(let u=a;u<b;u+=5){if(SL.due())yield;{const v=Math.min(u+5,b);if(this.inStreet((u+v)/2)){if(this.part.electric){const mn=this.part.main;if(mn&&u>=mn.a&&v<=mn.b&&!this.inBridge((u+v)/2,3))continue;{const paved=/^[CS]1$/.test(this.part.key);sweep(paved?bal:side,L,u,v,5,[[-1.75,-.4],[-1.7,-.09],[1.7,-.09],[1.75,-.4]],hex(paved?'#a59a85':'#a3906b'))};sweep(side,L,u,v,5,[[-7.2,-.45],[-6.4,-.12],[-1.7,-.1],[1.7,-.1],[6.4,-.12],[7.2,-.45]],hex('#a8956f'))}else sweep(bal,L,u,v,5,[[-4.6,-.5],[-4.5,-.1],[4.5,-.1],[4.6,-.5]],hex('#a59a85'));continue}if(this.part.electric){if(!this.inBridge((u+v)/2,1)){const m=(u+v)/2,c=this.byRoad(m)?-.105:-.158;sweep(side,L,u,v,5,[[-4.2,-.55],[-3,-.2],[-1.7,c],[1.7,c],[3,-.2],[4.2,-.55]],hex(c>-.12?'#a8956f':'#93815f'))}}else if(!this.inBridge((u+v)/2,1))sweep(bal,L,u,v,5,[[-3,-.95],[-1.6,-.2],[1.6,-.2],[3,-.95]],[st,st2,st])}}
      for(const x of[-.755,.755]){if(SL.due())yield;{sweep(g,L,a,b,2.5,[[x-.035,-.15],[x-.035,0]],rust);sweep(g,L,a,b,2.5,[[x+.035,-.15],[x+.035,0]],rust);sweep(g,L,a,b,2.5,[[x-.035,0],[x+.035,.001]],top)}}
      const m=g.mesh('track',this.sc,this.solid);m.receiveShadows=true;
      const t=tie.mesh('ties',this.sc,this.wood),M=[],C=[];
      for(let s=a;s<b;s+=.62){if(SL.due())yield;{const p=L.at(s),w=this.inBridge(s)?1.35:1,f=.7+R()*.3;M.push(...BABYLON.Matrix.Compose(V(w,1,1),BABYLON.Quaternion.FromEulerAngles(0,Math.atan2(p.tx,p.tz)+(R()-.5)*.02,0),V(p.x,p.y-.215,p.z)).asArray());C.push(.36*f,.28*f,.22*f,1)}}
      if(SL.due())yield;this.inst(t,M,C);
      const ms=[m,t];if(side.p.length){const q=side.mesh('verge',this.sc,this.dirt());q.receiveShadows=true;ms.push(q)}if(bal.p.length){const q=bal.mesh('ballast',this.sc,this.stone);q.receiveShadows=true;ms.push(q)}
      const P=[],PM=[];for(let n=Math.ceil(a/45)*45;n<b;n+=45){if(SL.due())yield;{if(this.part.electric||this.inT(n,8))continue;const s=this.poleAt(n),q=L.off(s,this.wlat(s)),p=L.at(s),y=this.inBridge(s,6)?p.y-1:this.h(q[0],q[2]);P.push(s);
        PM.push(...BABYLON.Matrix.Compose(V(1,1,1),BABYLON.Quaternion.FromEulerAngles(0,Math.atan2(p.tx,p.tz),0),V(q[0],y,q[2])).asArray())}}
      if(P.length){const q=pole.mesh('poles',this.sc,this.post);if(SL.due())yield;this.inst(q,PM);ms.push(q)}
      this.groups.push({s:(a+b)/2,r:900,ms})}}
    if(this.part.electric)return (yield*SL.m(this,'overhead',[]));
    // wires
    const wires=[];const top2=this.top2=n=>{const s=this.poleAt(n),lat=this.wlat(s),q=L.off(s,lat),p=L.at(s),y=this.inBridge(s,6)?p.y-1:this.h(q[0],q[2]);return{q,p,y:y+6.8}};
    for(let s=45;s+45<L.len;s+=45){if(SL.due())yield;{if(this.inT(s,8)||this.inT(s+45,8)||this.inT(s+22,8))continue;const a=top2(s),b=top2(s+45);
      for(const o of[-.85,.85]){if(SL.due())yield;{const l=[];for(let i=0;i<=5;i++){if(SL.due())yield;{const t=i/5,A=[a.q[0]+a.p.tz*o,a.q[2]-a.p.tx*o],B=[b.q[0]+b.p.tz*o,b.q[2]-b.p.tx*o];l.push(V(A[0]+(B[0]-A[0])*t,a.y+(b.y-a.y)*t-2.4*t*(1-t),A[1]+(B[1]-A[1])*t))}}wires.push(l)}}}}
    const w=BABYLON.MeshBuilder.CreateLineSystem('wires',{lines:wires},this.sc);w.color=new BABYLON.Color3(.2,.2,.2);w.alpha=.55;w.isPickable=false;w.freezeWorldMatrix();
  });
SL.fn(World.prototype.creek,function*(){this.water=new Creek(this);(yield*SL.m(this.water,'rocks',[]))});
SL.fn(World.prototype.ocean,function*(){const lp=this.part.loop,m=BABYLON.MeshBuilder.CreateGround('sea',{width:150000,height:110000,subdivisions:40},this.sc);m.position.set(this.X1/2,this.part.sea,(lp?this.Z1-100:2800)-55000);m.material=(yield*SL.m(this.water,'ocean',[]));m.isPickable=false;m.alphaIndex=0;m.freezeWorldMatrix();this.sea=m});
SL.fn(World.prototype.towns,function*(){const L=this.line,R=rng(12),yel=hex('#d8b25a'),brn=hex('#6a4327'),roof=hex('#6b5a4c'),plank=hex('#9a8360'),dark=hex('#2b2f31');
    for(const q of this.depots){if(SL.due())yield;{if(this.part.electric){if(SL.due())yield;this.carStop(q);continue}const p=L.at(q.s),k=q.side,ry=Math.atan2(p.tx,p.tz),g=new Geo(),small=this.part.small.includes(q.name),l=small?6:q.name==='Los Gatos'?26:17;
      if(!small)sweep(g,L,q.s-34,q.s+34,4,[[k*2.05,-.8],[k*2.05,.12],[k*5.4,.12],[k*5.4,-.8]],[brn,plank,brn]);
      if(!small)for(const e of[-1,1]){if(SL.due())yield;{const u=q.s+e*34,t=L.at(u),A=[[2.05,-.8],[2.05,.12],[5.4,.12],[5.4,-.8]].map(([a,b])=>{const v=L.off(u,k*a);return[v[0],t.y+b,v[2]]});g.face(A,brn,[t.tx*e,0,t.tz*e])}}
      g.at(p.x,p.y,p.z,0,ry,0);const X=k*9;
      const f=new Skin(),r=new Skin(),Q=this.skin.cells;f.m=r.m=g.m;const sd=k*Math.PI/2,rc=hex('#7a6552');
      if(small&&BARE.has(q.name)||q.name==='San Jose'){}else if(q.name==='Call of the Wild'){const lg=hex('#7a573a'),l2=hex('#8d6a49');for(let i=0;i<9;i++){if(SL.due())yield;{g.cyl(.125,.125,l,X-k*3.5,.12+i*.235,0,'z',i%2?lg:l2,8);if(i<4)g.cyl(.12,.12,l,X-k*.5,.12+i*.235,0,'z',i%2?lg:l2,8);for(const e of[-1,1]){if(SL.due())yield;g.cyl(.12,.12,3.3,X-k*2,.24+i*.235,e*(l/2-.15),'x',i%2?l2:lg,8)}}}for(const e of[-1,1]){if(SL.due())yield;g.cyl(.13,.13,2.1,X-k*.5,1.05,e*(l/2-.15),'y',lg,8);}r.pitch(4.4,1.2,l+1.4,X-k*2,1.88,0,rc)}
      else if(small){f.wall(Q.ev,X-k*3.5,0,-sd).wall(Q.ev,X-k*.5,0,sd);for(const e of[-1,1]){if(SL.due())yield;f.wall(Q.ev,X-k*2,e*l/2,e>0?0:Math.PI,3);}r.pitch(4.4,1.2,l+1.4,X-k*2,1.88,0,rc)}
      else{const F=Q['dl'+l];f.wall(F,X-k*3,0,-sd).wall(F,X+k*3,0,sd);for(const e of[-1,1]){if(SL.due())yield;f.wall(Q.de,X,e*l/2,e>0?0:Math.PI,6,2.34);}
        f.wall(Q.db,X-k*3.9,0,-sd,3.2,0,undefined,2.84);for(const e of[-1,1]){if(SL.due())yield;f.wall(Q.de2,X-k*3.05,e*1.6,e>0?0:Math.PI,1.7,0,undefined,2.84);}
        const sl=.78,ey=3.5-1.85*sl+.1;r.pitch(9.7,4.85*sl,l+2.4,X,ey,0,rc);for(const e of[-1,1]){if(SL.due())yield;{for(const h of[-1,1]){if(SL.due())yield;{const L2=Math.hypot(4.85,4.85*sl);g.m=null;const M0=f.m,Z=e*(l/2+1.26);g.m=BABYLON.Matrix.RotationYawPitchRoll(0,0,-h*Math.atan(sl)).multiply(BABYLON.Matrix.Translation(X+h*2.42,ey+2.42*sl-.1,Z)).multiply(M0);g.box(L2,.28,.09,0,0,0,[.86,.8,.64]);g.m=M0}}
          g.box(.09,1.2,.09,X,ey+4.85*sl+.45,e*(l/2+1.2),[.86,.8,.64]).box(.2,.2,.2,X,ey+4.85*sl+.35,e*(l/2+1.2),brn).box(1.5,.12,.08,X,ey+4.85*sl-1.1,e*(l/2+1.2),[.86,.8,.64])}}for(const h of[-1,1]){if(SL.due())yield;g.box(.06,.2,l+2.4,X+h*4.89,ey-.05,0,brn);}g.box(.7,2,.7,X,6.1,l*.22,hex('#8b4a36')).box(.86,.14,.86,X,7.1,l*.22,hex('#6d3a2b'));
        // each awning brace is one slanted timber from a post on the wall up to the eave, set between the doors and windows
        for(const h of[-1,1]){if(SL.due())yield;for(const o of l>20?[3.85,6.35,8.4,11.3,12.8]:[3.85,6.74,8.3]){if(SL.due())yield;for(const e of[-1,1]){if(SL.due())yield;{const M0=g.m;g.box(.1,1.95,.13,X+h*3.05,2.4,e*o,brn);g.m=BABYLON.Matrix.RotationYawPitchRoll(0,0,h*Math.atan2(.93,1.32)).multiply(BABYLON.Matrix.Translation(X+h*3.72,1.99,e*o)).multiply(M0);g.box(1.63,.12,.11,0,0,0,brn);g.m=M0}}}}
        // slatted benches, set out along the platform as it curves; anyone sitting takes a place on one of these
        const seat=hex('#a87a4c'),iron=hex('#33363a');q.benches=[-22,22].map(z=>{const u=L.off(q.s+z,k*4.55),t=L.at(q.s+z);return{x:u[0],y:t.y+.12,z:u[2],ry:Math.atan2(-t.tz*k,t.tx*k)}});for(const b of q.benches){if(SL.due())yield;{const M0=g.m;g.at(b.x,b.y,b.z,0,b.ry,0);
          for(let i=0;i<5;i++){if(SL.due())yield;g.box(2.1,.03,.075,0,.445,-.19+i*.1,seat);}for(let i=0;i<4;i++){if(SL.due())yield;g.box(2.1,.075,.028,0,.56+i*.115,-.262-i*.02,seat);}
          for(const e of[-.95,0,.95]){if(SL.due())yield;g.box(.05,.43,.05,e,.215,.19,iron).box(.05,.43,.05,e,.215,-.21,iron).box(.05,.04,.5,e,.41,-.01,iron).box(.045,.56,.035,e,.7,-.3,iron).box(.05,.035,.44,e,.66,-.03,iron).box(.04,.24,.04,e,.54,.17,iron);}g.m=M0}}}
      for(const[S,n,t]of[[f,'depotwalls',this.front],[r,'depotroof',this.shingle]]){if(SL.due())yield;if(S.p.length)S.home().mesh(n,this.sc,t).freezeWorldMatrix();}
      const m=g.p.length&&g.home().mesh('depot',this.sc,this.wood);m&&m.freezeWorldMatrix();
      const mt=this.label(q.name,3.6,.62,'#f3ecd8','#1d1a16');const al=small?0:l/2+5;
      for(const e of small?[0]:[-1,1]){if(SL.due())yield;{const s=q.s+e*al;const pp=L.at(s),b=L.off(s,k*(small?4:4.9),2.7);
        for(const f of[0,Math.PI]){if(SL.due())yield;{const n=BABYLON.MeshBuilder.CreatePlane('sign',{width:3.6,height:.62},this.sc);n.material=mt;n.position.set(...b);n.rotation.y=Math.atan2(pp.tx,pp.tz)+f+k*.0;n.translate(BABYLON.Axis.Z,-.09,BABYLON.Space.LOCAL);n.isPickable=false;n.freezeWorldMatrix()}}
        if(!small){const zz=e*(l/2+.07),gn=BABYLON.MeshBuilder.CreatePlane('sign',{width:2.7,height:.465},this.sc);gn.material=mt;const c=Math.cos(ry),sn=Math.sin(ry);gn.position.set(p.x+X*c+zz*sn,p.y+3.42,p.z-X*sn+zz*c);gn.rotation.y=ry+(e>0?Math.PI:0);gn.isPickable=false;gn.freezeWorldMatrix()}
        const o=new Geo().at(...L.off(s,k*(small?4:4.9),0),0,Math.atan2(pp.tx,pp.tz),0).box(.14,3.1,.14,-1.6,1.2,0,brn).box(.14,3.1,.14,1.6,1.2,0,brn).home().mesh('posts',this.sc,this.post);o.freezeWorldMatrix()}}
      if(this.part.tanks.includes(q.name))(this.tanks??=[]).push(new WaterTank(this,q))}}
    this.noTree=[];if(SL.due())yield;(yield*SL.m(this,'stops1923',[]));
    const walls=['#f1ead9','#e2cfa2','#c4d0bf','#aebdc8','#d9b195','#f4f0e6','#b9a77f','#9fae94','#c98f6d'].map(hex),roofs=['#7d6f64','#8a5f4a','#6b7270','#77694f'].map(hex),kinds=[],Q=this.skin.cells;
    for(const v of[0,1,2]){if(SL.due())yield;{const g=new Geo(),f=new Skin(),r=new Skin(),w=[.93,.9,.82],W=[6.5,7.5,9][v],D=[9,8,11][v],h=[3.6,5.8,3.8][v],pr=2.7;
      f.wall(Q['hf'+v],0,D/2,0,W,pr).wall(Q['hb'+v],0,-D/2,Math.PI,W,pr).wall(Q['hs'+v],W/2,0,Math.PI/2).wall(Q['hs'+v],-W/2,0,-Math.PI/2);
      const ov=.55,sl=pr/(W/2),y=h-ov*sl+.06;r.pitch(W+2*ov,pr+ov*sl,D+1.1,0,y,0,[1,1,1]);
      for(const e of[-1,1]){if(SL.due())yield;for(const q of[-1,1]){if(SL.due())yield;{const L2=Math.hypot(W/2+ov,pr+ov*sl);g.at(e*(W/2+ov)/2,y+(pr+ov*sl)/2-.09,q*(D/2+.6),0,0,-e*Math.atan2(pr,W/2)).box(L2,.24,.07,0,0,0,w).home()}}}
      const pw=v===2?W-.4:W*.8,ph=2.75;r.quad([[-pw/2-.2,ph-.1,D/2+2.35],[pw/2+.2,ph-.1,D/2+2.35],[pw/2+.2,ph+.55,D/2],[-pw/2-.2,ph+.55,D/2]],[[pw/2.4,.95],[0,.95],[0,0],[pw/2.4,0]],[0,.96,.27],[.92,.92,.92]);
      g.box(pw+.3,.22,.12,0,ph-.24,D/2+2.2,w).box(pw,.16,2.2,0,.12,D/2+1.1,hex('#9b8a70')).box(pw,.5,.08,0,-.2,D/2+2.16,hex('#7d6f58')).box(1.6,.18,.4,0,-.14,D/2+2.4,hex('#8f7d63'));
      const np=v===2?5:4;for(let i=0;i<np;i++){if(SL.due())yield;{const x=-pw/2+.1+i*(pw-.2)/(np-1);g.box(.13,ph-.3,.13,x,.2+(ph-.3)/2,D/2+2.1,w);for(const e of[-1,1]){if(SL.due())yield;if((i||e>0)&&(i<np-1||e<0))g.at(x+e*.2,ph-.5,D/2+2.12,0,0,e*.78).box(.42,.07,.06,0,0,0,w).home()}}}
      for(let i=0;i<np-1;i++){if(SL.due())yield;{const x0=-pw/2+.1+i*(pw-.2)/(np-1),x1=x0+(pw-.2)/(np-1);if(Math.abs((x0+x1)/2)<.7||(np===4&&i===1))continue;g.box(x1-x0,.07,.07,(x0+x1)/2,1,D/2+2.1,w);for(let x=x0+.16;x<x1-.08;x+=.17){if(SL.due())yield;g.box(.04,.72,.04,x,.62,D/2+2.1,w)}}}
      const br=hex('#94513b');g.box(.75,2,.6,W*.18,h+pr-.1,-1.5,br).box(.88,.16,.73,W*.18,h+pr+.82,-1.5,hex('#7d4230'));kinds.push([f,r,g])}}
    {const f=new Skin(),r=new Skin(),g=new Geo(),w=[.8,.77,.7];f.wall(Q.bf,0,6.5,0,9,3.6).wall(Q.bf,0,-6.5,Math.PI,9,3.6).wall(Q.bs,4.5,0,Math.PI/2).wall(Q.bs,-4.5,0,-Math.PI/2);r.pitch(10,4,14,0,3.86,0,[1,1,1]);g.box(9.1,.12,.12,0,4.2,6.52,w);kinds.push([f,r,g])}
    const used=[];if(this.part.loop){if(this.part.key==='3')(yield*SL.m(this,'landmarks2',[used,PARTS[1].meta.dx-this.d.dx,PARTS[1].meta.dz-this.d.dz]));if(this.part.key==='U1')this.muni(PARTS[1].meta.dx-this.d.dx,PARTS[1].meta.dz-this.d.dz);if(this.part.key==='10'){if(SL.due())yield;(yield*SL.m(this,'landmarks',[used,-this.d.dx,-this.d.dz]));for(const[x,z,r]of[[1587,12003,32],[1690,11962,11],[1757,12906,19]]){if(SL.due())yield;this.town_.claim(x-this.d.dx,z-this.d.dz,0,[r,Math.min(r,20)],'novitiate');}if(SL.due())yield;(yield*SL.m(this,'street',[used]))}if(this.part.key==='U1'||this.part.key==='D1')this.unionYard(used);if(this.part.electric)this.steamSites(used);if(SL.due())yield;(yield*SL.m(this,'landmarks3',[used]))}else if(this.part===PARTS[0]){if(SL.due())yield;(yield*SL.m(this,'landmarks',[used]));if(SL.due())yield;(yield*SL.m(this,'street',[used]));if(SL.due())yield;(yield*SL.m(this,'landmarks3',[used,'1']))}else{if(SL.due())yield;(yield*SL.m(this,'landmarks2',[used]));if(SL.due())yield;(yield*SL.m(this,'landmarks3',[used,'2']))}
    this.houses0=used;this.plainKinds=kinds;(yield*SL.m(this.town_,'build',[]))});
SL.fn(World.prototype.landmarks,function*(used,ox=0,oz=0){ // named buildings, placed from the 1919 map and drawn after photographs; sizes are estimates
    const Q=this.skin.cells,L=this.line,f=new Skin(),r=new Skin(),g=new Geo(),S=[],W=[.93,.9,.82],pos=(x,z,ry,y,R0=12)=>{used.push([x,z]);this.noTree.push([x,z,R0+5]);S.push([x,z,R0]);for(const G of[f,r,g])G.at(x,y,z,0,ry,0)},low=(x,z,a)=>Math.min(...[[-a,-a],[a,-a],[-a,a],[a,a],[0,0]].map(o=>this.h(x+o[0],z+o[1]))),mid=(x,z,a)=>[[-a,-a],[a,-a],[-a,a],[a,a],[0,0]].reduce((s,o)=>s+this.h(x+o[0],z+o[1])/5,0);
    const hall=(q,cx,cz,w,d,n,m,tint)=>{for(let i=0;i<n;i++)for(const e of[0,1])f.wall(q,cx+(i-(n-1)/2)*w/n,cz+(e?-1:1)*d/2,e*Math.PI,w/n,0,tint);for(let i=0;i<m;i++)for(const e of[-1,1])f.wall(q,cx+e*w/2,cz+(i-(m-1)/2)*d/m,e*Math.PI/2,d/m,0,tint)};
    // Sacred Heart Novitiate: four storeys under a mansard, wings either side of a south-facing court
    {const x=1587+ox,z=12003+oz,y=mid(x,z,18);pos(x,z,Math.PI-.12,y,30);for(const e of[-1,1]){if(SL.due())yield;{used.push([x+e*18,z],[x+e*18,z-14]);this.noTree.push([x+e*18,z-12,24])}}hall(Q.nv,0,0,36,13,3,1);for(const e of[-1,1]){if(SL.due())yield;hall(Q.nv,e*22,8,11,30,1,3);}
      for(const e of[-1,1]){if(SL.due())yield;{r.pitch(12,1.8,31,e*22,13.5,8,hex('#6b6a68'),5);g.box(11.8,.4,30.8,e*22,13.5,8,[.84,.8,.7])}}g.box(37,.45,14,0,13.55,0,[.84,.8,.7]);
      const M=f.m;f.m=BABYLON.Matrix.Translation(0,13.75,0).multiply(M);for(let i=0;i<3;i++){if(SL.due())yield;for(const e of[0,1]){if(SL.due())yield;f.wall(Q.nm,(i-1)*11.4,(e?-1:1)*5.9,e*Math.PI,11.4);}}for(const e of[-1,1]){if(SL.due())yield;f.wall(Q.nm,e*17.1,0,e*Math.PI/2,11.8);}f.m=M; // mansard storey
      g.box(35,.3,12.6,0,16.7,0,[.8,.76,.66]);r.pitch(12,1.2,34,0,16.8,0,hex('#5c5c5c'),5);
      for(const c of[-10,10]){if(SL.due())yield;g.box(1,2.4,1,c,18.4,0,hex('#8d5a45'));}g.box(4,2.6,4,0,18.6,0,[.85,.81,.71]).box(4.6,.25,4.6,0,20,0,[.8,.76,.66]).cone(3,2.4,0,20.1,0,hex('#5c5c5c'),hex('#4c4c4c'),4,.785).box(.12,2.4,.12,0,23.4,0,W).box(1.1,.12,.12,0,23.9,0,W);
      for(let v=0;v<3;v++){if(SL.due())yield;for(const e of[-1,1]){if(SL.due())yield;g.box(9.6,.18,2.2,e*22,3.2+v*3.35,24.1,W);}}for(const e of[-1,1]){if(SL.due())yield;for(const q of[-4.6,-1.5,1.5,4.6]){if(SL.due())yield;g.box(.22,10,.22,e*22+q,4.9,25,W)}}}
    // the Novitiate's cement winery of 1893, hip roof and vented tower
    {const x=1690+ox,z=11962+oz,y=low(x,z,8)+1;pos(x,z,Math.PI-.5,y,13);hall(Q.wn,0,0,14.2,14,1,1);g.box(15.3,.35,15.1,0,10.05,0,[.72,.68,.6]);r.pitch(15.6,3,15.2,0,10.2,0,hex('#77706a'),6.6);g.box(3.2,2.9,3.2,0,13.9,0,[.68,.64,.56]);for(const e of[-1,1]){if(SL.due())yield;for(let i=0;i<8;i++){if(SL.due())yield;g.box(2.4,.06,.1,0,12.9+i*.28,e*1.63,[.45,.41,.35]).box(.1,.06,2.4,e*1.63,12.9+i*.28,0,[.45,.41,.35]);}}g.cone(3,1.5,0,15.35,0,hex('#77706a'),hex('#6a645e'),4,.785)}
    // Forbes Mill: the stone annex of 1880, 73 by 32 feet and two storeys, from the measured drawings of 1979 (HABS CA-2062); behind it the one storey
    // of the old mill, 54 by 73 feet, that stood from 1915 to 1929 (place and size: Sanborn map of 1908). Its height and flat roof are guesses.
    {const A=-.456,x=1766+ox,z=12911+oz,sn=Math.sin(A),cs=Math.cos(A),at=(u,v)=>[x+u*cs+v*sn,z-u*sn+v*cs],y=Math.min(...[-8,0,8].map(v=>this.h(...at(6,v))))+.1,L2=22.33,W2=9.73,wood=hex('#6b5a47'),rock=[.5,.47,.42];pos(x,z,A,y,15);
      f.wall(Q.fm,W2/2,0,Math.PI/2,L2);for(const v of[-1,1]){if(SL.due())yield;{f.wall(Q.fn,-W2/2,v*L2/4,-Math.PI/2,L2/2);f.wall(Q.fn,0,v*L2/2,v>0?0:Math.PI,W2,.75)}}
      r.pitch(W2+.7,.8,L2+.6,0,6.93,0,hex('#77706a'));for(const e of[-1,1]){if(SL.due())yield;for(let i=0;i<24;i++){if(SL.due())yield;g.box(.3,.16,.09,e*(W2/2+.14),6.85,-L2/2+.4+i*.93,wood);}}
      const mx=-W2/2-11.1,mz=-L2/2+8.2,T=3.7,M=at(mx,mz);for(const v of[-1,1]){if(SL.due())yield;f.wall(Q.fm,mx,mz+v*8.2,v>0?0:Math.PI,22.2,0,[1,1,1],T);}for(const v of[-1,1]){if(SL.due())yield;f.wall(Q.fn,mx-11.1,mz+v*4.1,-Math.PI/2,8.2,0,[1,1,1],T);}
      g.box(22.5,.22,16.7,mx,T+.02,mz,[.3,.28,.26]);for(const v of[-1,1]){if(SL.due())yield;g.box(22.5,.3,.5,mx,T+.2,mz+v*8.1,rock);}g.box(.5,.3,16.7,mx-11,T+.2,mz,rock);
      this.noTree.push([M[0],M[1],19]);S.push([M[0],M[1],14])}
    // Hotel Lyndon, across the street from the Los Gatos depot
    {const q=this.depots.find(e=>e.name==='Los Gatos'),k=1,H=q.s-LYNDON[0],p=L.at(H),c=L.off(H,LYNDON[1]),fr=L.off(H,LYNDON[1]-9),y=Math.max(this.h(fr[0],fr[2]),mid(c[0],c[2],6))+.1,ry=Math.atan2(p.tx,p.tz)-k*Math.PI/2,red=hex('#94452f');pos(c[0],c[2],ry,y,18);(this.hotels??=[]).push({name:'HOTEL LYNDON',x:c[0],y,z:c[2],ry,w:54,d:13});for(const e of[-20,20]){if(SL.due())yield;{const u=L.off(H+e,LYNDON[1]);used.push([u[0],u[2]]);S.push([u[0],u[2],14])}}
      for(const e of[-1,1]){if(SL.due())yield;{f.wall(Q.hl,e*11.25,6,0,13);f.wall(Q.hl,e*22.2,7.2,0,9);f.wall(Q.hl,e*17.75,6.6,-e*Math.PI/2,1.2)}}f.wall(Q.hc,0,7.2,0,9.5,3.9);for(let i=0;i<4;i++){if(SL.due())yield;f.wall(Q.hl,(i-1.5)*13.35,-6,Math.PI,13.35);}for(const e of[-1,1]){if(SL.due())yield;f.wall(Q.hl,e*26.7,.6,e*Math.PI/2,13);}
      for(const e of[-1,1]){if(SL.due())yield;f.wall(Q.hl,e*4.75,6.6,e*Math.PI/2,1.2);}for(let u=-36;u<=40;u+=9){if(SL.due())yield;for(let v=16;v<41;v+=8){if(SL.due())yield;{const o=L.off(H+u,k*v);this.noTree.push([o[0],o[2],8])}}}for(const e of[-20,0,20]){if(SL.due())yield;{const u=L.off(H+e,LYNDON[1]);this.noTree.push([u[0],u[2],17])}}
      const M=f.m,tu=(G,x0,z0,a)=>{G.m=BABYLON.Matrix.RotationY(a).multiply(BABYLON.Matrix.Translation(x0,0,z0)).multiply(M)};tu(r,0,0,Math.PI/2);r.pitch(14,4.1,54.6,0,7.25,0,red,6);r.m=M;r.pitch(10.9,4.5,12.4,0,7.12,1.6,red);for(const e of[-1,1]){if(SL.due())yield;r.pitch(9.8,3.6,10,e*22.2,7.22,3.4,red,4);}
      for(const x of[-14.5,-11.6,-8.7,8.7,11.6,14.5]){if(SL.due())yield;{g.box(1,.9,1.6,x,8.7,4.1,W);g.cone(.95,.7,x,9.1,4.3,red,red,4,.785)}}g.box(54.2,.24,.35,0,7.3,6.4,W);
      const T=[26.2,7.2];for(let i=0;i<10;i++){if(SL.due())yield;{const a=i*.6283;g.box(.1,.1,.1,T[0],0,T[1],W)}}g.cyl(1.75,1.75,8.6,T[0],4,T[1],'y',[.95,.93,.87],14).cyl(2.1,2.1,.25,T[0],8.35,T[1],'y',W,14).cone(2.25,2.7,T[0],8.45,T[1],red,red,14);for(let i=0;i<7;i++){if(SL.due())yield;{const a=-.9+i*.55;g.at(0,0,0);g.m=BABYLON.Matrix.RotationY(a).multiply(BABYLON.Matrix.Translation(T[0]+Math.sin(a)*1.72,0,T[1]+Math.cos(a)*1.72)).multiply(M);for(const h of[1.8,5.4]){if(SL.due())yield;g.box(.85,1.75,.09,0,h,0,W).box(.62,1.5,.12,0,h,0,[.13,.16,.17])}}}g.m=M;
      g.box(.16,17,.16,-19,8.5,12.5,W).box(2.6,1.5,.04,-17.6,15.8,12.5,hex('#a8423c')).box(1.1,.8,.06,-18.35,16.15,12.5,hex('#2f3f66'));
      for(const x of[-17,-7.5,7.5,17]){if(SL.due())yield;this.palm(g,x,10.8,5.5+Math.abs(x)*.12)}}
    // stores and hotels beside the smaller stations
    const beside=(name,ds,side,lat,cell,w,d,h,o={})=>{const q=this.depots.find(e=>e.name===name);if(!q)return 1;const k=q.side*side,s=q.s+ds,p=L.at(s),c=L.off(s,k*(lat+d/2)),fr=L.off(s,k*lat);if(this.s2(this.cd,c[0],c[2])<9)return 0;const y=this.h(fr[0],fr[2])+.15,ry=Math.atan2(p.tx,p.tz)-k*Math.PI/2;pos(c[0],c[2],ry,y,8);if(o.porch||o.balcony)(this.fronts??=[]).push({x:c[0],z:c[2],ry,y,d,kind:o.porch?'store':'hotel'});
      f.wall(Q[cell],0,d/2,0,w,o.gable||0,o.c);for(const e of[-1,1])f.wall(Q.sw,e*(w/2-(o.gable?0:.2)),0,e*Math.PI/2,d,0,o.t||[.9,.88,.8],h);f.wall(Q.sw,0,-d/2,Math.PI,w,0,o.t||[.9,.88,.8],h);
      if(o.gable){r.pitch(w+1.2,o.gable+.42,d+1.2,0,h-.4,0,hex('#6f645a'));for(const e of[-1])f.quad([[-w/2,h,-d/2],[w/2,h,-d/2],[0,h+o.gable,-d/2]],[[0,0],[0,0],[0,0]],[0,0,-1],[.5,.4,.3])}else r.quad([[-w/2,h-.9,-d/2],[w/2,h-.9,-d/2],[w/2,h-.3,d/2],[-w/2,h-.3,d/2]],[[0,0],[4,0],[4,4],[0,4]],[0,1,0],hex('#8a8178'));
      if(o.porch){const c2=hex('#8f8579');r.quad([[-w/2,3.5,d/2+.05],[w/2,3.5,d/2+.05],[w/2,2.9,d/2+2.6],[-w/2,2.9,d/2+2.6]],[[0,0],[w/2.4,0],[w/2.4,1.1],[0,1.1]],[0,.97,.24],c2);for(let i=0;i<5;i++)g.box(.14,2.9,.14,-w/2+.1+i*(w-.2)/4,1.45,d/2+2.45,W);g.box(w,.16,2.7,0,.05,d/2+1.35,hex('#9b8a70'))}
      if(o.balcony){g.box(4.4,.14,1.5,0,3.7,d/2+.75,W);for(const x of[-2.1,0,2.1])g.box(.12,.95,.12,x,4.2,d/2+1.42,W).box(.14,3.7,.14,x===0?9e3:x,1.85,d/2+1.42,W);g.box(4.4,.08,.08,0,4.7,d/2+1.42,W);for(let x=-2;x<2.1;x+=.2)g.box(.05,.8,.05,x,4.2,d/2+1.42,W)}return 1};
    beside('Alma',34,-1,17,'al',11,14,5.2,{porch:1})||beside('Alma',52,1,20,'al',11,14,5.2,{porch:1});
    // Wrights: hotel and store across the creek by the tunnel, with an open yard to the track (photographs of 1905 and about 1910)
    beside('Wrights',148,-1,21,'wh',13,7.5,7.6,{balcony:1});beside('Wrights',129,-1,20,'ws',11,13,4.6,{porch:1});{const q=this.depots.find(e=>e.name==='Wrights');if(q)for(const u of[120,134,148]){if(SL.due())yield;for(const v of[8,17]){if(SL.due())yield;{const o=L.off(q.s+u,-v);this.noTree.push([o[0],o[2],9])}}}}
    beside('Laurel',-30,1,17,'ls',9,12,6.2,{gable:3.2,t:[.62,.48,.36]})||beside('Laurel',-30,-1,17,'ls',9,12,6.2,{gable:3.2,t:[.62,.48,.36]});
    const B=[];for(const c of S){if(SL.due())yield;this.blot(B,c[0],c[1],c[2]*.8);}if(SL.due())yield;this.shadeInst(B);
    const m1=f.home().mesh('landwalls',this.sc,this.front),m2=r.home().mesh('landroofs',this.sc,this.shingle),m3=g.home().mesh('landtrim',this.sc,this.wood);for(const m of[m1,m2,m3]){if(SL.due())yield;m.freezeWorldMatrix()}});
SL.fn(World.prototype.street,function*(used){ // the stores of Los Gatos, in rows where the Sanborn map of 1908 has them
    const T=this.town_,X0=this.d.dx||0,Z0=this.d.dz||0,f=new Skin(),r=new Skin(),g=new Geo(),Q=this.skin.cells,S=[];let n=0;
    for(const[x0,z0,x1,z1,e,from,to]of LGROWS){if(SL.due())yield;{const l=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/l,tz=(z1-z0)/l,nx=tz*e,nz=-tx*e;for(let u=from+4.15;u<=to-4.1;u+=8.3){if(SL.due())yield;{const at=v=>[x0-X0+tx*u+nx*v,0,z0-Z0+tz*u+nz*v],ay=Math.atan2(-nx,-nz),go=[0,1,2,3,4,6].find(v=>{const m=at(17.3+v),C=Math.cos(ay),D=Math.sin(ay);return[[-4,-7],[4,-7],[-4,7],[4,7],[0,7],[0,-7],[-4,0],[4,0]].every(o=>{const x=m[0]+o[0]*C+o[1]*D,z=m[2]-o[0]*D+o[1]*C;return x>9&&z>9&&x<this.X1-9&&z<this.Z1-9&&!T.onRoad(x,z,null,-1)&&this.s2(this.td,x,z)>4.5&&this.s2(this.cd,x,z)>14})&&T.free(m[0],m[2],ay,[3.85,7])});if(go===undefined)continue;const c=at(17.3+go),fr=at(10.3+go);
      const y=this.h(fr[0],fr[2]);if(Math.abs(this.h(c[0],c[2])-y)>4)continue;n++;for(const v of[5,12,19]){if(SL.due())yield;{const o=at(v);this.noTree.push([o[0],o[2],8])}}const ry=ay,k=0,lot={x:c[0],z:c[2],ry:ry-k*Math.PI/2,size:2};(this.lotRow??=[]).push(lot);SHOPS.assign(this,this.lotRow);const v=lot.v-7;used.push([c[0],c[2]]);S.push(c);this.town_.claim(c[0],c[2],ry-k*Math.PI/2,[3.85,7.1]);
      for(const G of[f,r,g]){if(SL.due())yield;G.at(c[0],y+.15,c[2],0,ry-k*Math.PI/2,0);}
      const wood=v===3,sd=wood?Q.sw:v?Q.sp:Q.sb,tint=lot.c,H=7.7;SHOPS.face(f,Q,lot);for(const e of[-1,1]){if(SL.due())yield;f.wall(sd,e*4,0,e*Math.PI/2,14,0,tint);}f.wall(sd,0,-7,Math.PI,8,0,tint);
      r.quad([[-4,H-.6,-7],[4,H-.6,-7],[4,H-.4,7],[-4,H-.4,7]],[[0,0],[3,0],[3,5],[0,5]],[0,1,0],[.35,.33,.31]);
      const tr=v===1?hex('#7a3b2a'):[.88,.85,.76];g.box(8.2,.3,.6,0,H-.1,7.15,tr).box(8.1,.2,.4,0,H-.38,7.1,tr).box(8.05,.16,.3,0,4.35,7.08,tr);
      g.box(8.3,.14,3.2,0,.02,8.6,hex('#a39a89'));
      SHOPS.trim(g,lot);
      if(n%3===0){for(const e of[-3.9,3.9]){if(SL.due())yield;g.box(.12,2.6,.12,e,1.3,9.9,hex('#4a3a2a'));}g.box(7.9,.1,.1,0,1.05,9.9,hex('#5a4632'))}}}}}
    if(!n)return;f.home().mesh('shops',this.sc,this.front).freezeWorldMatrix();r.home().mesh('shoproofs',this.sc,this.shingle).freezeWorldMatrix();g.home().mesh('shoptrim',this.sc,this.wood).freezeWorldMatrix();const B=[];for(const c of S){if(SL.due())yield;this.blot(B,c[0],c[2],8);}if(SL.due())yield;this.shadeInst(B)});
World.NONE=[];
