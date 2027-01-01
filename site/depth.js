// Keeping the picture still: three reasons why walls, roofs, bridges and streetcars used to shimmer, and what is done about each.
// How close to the camera does anything stand? The graphics card tells near from far with a fixed number of steps, most of them spent right in front of the camera. When the
// drawing begins a few metres out instead of at 25 cm, two surfaces a hand apart half a mile away no longer trade places from picture to picture (the shimmering in the videos).
// So the first metres are drawn alone, small and unseen, and the card is only asked whether anything was there. If not, the drawing may begin that far out.
// Only while a video is made: the ride itself keeps its fixed distances.
'use strict';
class Near{
  constructor(sc,cam){this.sc=sc;this.cam=cam;this.e=sc.getEngine();this.i=0;this.n=0;this.wait=null;const g=this.gl=this.e._gl;this.ok=!!g?.createQuery&&!!g.ANY_SAMPLES_PASSED}
  get z(){return Near.Z[this.i]}
  // draw what lies between the lens and a little more than level i; the answer comes later
  ask(i){const{sc,cam,gl}=this,B=BABYLON,far=Near.Z[i]*1.35,p=cam.position;
    if(!this.rt){this.rt=new B.RenderTargetTexture('near',{width:512,height:512},sc,false);this.rt.renderParticles=this.rt.renderSprites=false;this.rt.noPrePassRenderer=true;this.rt.refreshRate=0;const c=this.c=new B.FreeCamera('near',p.clone(),sc);c.inputs.clear();this.rt.activeCamera=c}
    const c=this.c,a=this.e.getAspectRatio(cam);c.position.copyFrom(p);c.rotation.copyFrom(cam.rotation);c.minZ=.12;c.maxZ=far;c.layerMask=cam.layerMask;const t=Math.tan(cam.fov/2)*1.12;c.fov=2*Math.atan(t);c.freezeProjectionMatrix(B.Matrix.PerspectiveFovLH(c.fov,a,.12,far));
    const reach=far*Math.hypot(1,t,t*a),A=sc.getActiveMeshes(),L=[];for(let k=0;k<A.length;k++){const m=A.data[k];if(m.infiniteDistance||Near.SKIP.test(m.name)||!m.isEnabled())continue;const b=m.getBoundingInfo().boundingBox,u=b.minimumWorld,v=b.maximumWorld;
      if(m.alwaysSelectAsActiveMesh||m.hasThinInstances||p.x>u.x-reach&&p.x<v.x+reach&&p.y>u.y-reach&&p.y<v.y+reach&&p.z>u.z-reach&&p.z<v.z+reach)L.push(m)}
    this.rt.renderList=L;const q=gl.createQuery(),was=sc.activeCamera;gl.beginQuery(gl.ANY_SAMPLES_PASSED,q);try{this.rt.render()}finally{gl.endQuery(gl.ANY_SAMPLES_PASSED);sc.activeCamera=was}gl.flush();return this.wait={q,i}}
  answer(){const w=this.wait,g=this.gl;if(!w||!g.getQueryParameter(w.q,g.QUERY_RESULT_AVAILABLE))return null;const hit=!!g.getQueryParameter(w.q,g.QUERY_RESULT);g.deleteQuery(w.q);this.wait=null;return{i:w.i,hit}}
  drop(){if(this.wait){this.gl.deleteQuery(this.wait.q);this.wait=null}}
  // for a video: every picture waits until its own answer is there
  async settle(fresh){if(!this.ok)return;const test=async i=>{this.drop();this.ask(i);for(let k=0;k<400;k++){const r=this.answer();if(r)return!r.hit;await new Promise(y=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();y()};c.port2.postMessage(0)});if(k>50)await new Promise(y=>setTimeout(y,5))}this.drop();return false};
    const top=Near.Z.length-1;if(fresh)this.i=0;while(this.i&&!await test(this.i))this.i--;if(fresh||++this.n%6===0)while(this.i<top&&await test(this.i+1))this.i++;this.cam.minZ=this.z}
}
Near.Z=[.25,.4,.7,1.4,3,7];Near.SKIP=/^(sky|dome|glow|shafts|shaft|mark|drift|leaflets|woodsmoke|smoke)$/;
// The ride's landscapes are kilometres wide, and a graphics card counts with seven digits. The depth of a corner used to be worked out from big numbers twice, once above and
// once below the line, and the two were rounded differently: at 25 m that alone is worth 3 cm, so walls on walls flickered. Here depth follows from the distance itself.
Near.even=engine=>{const make=engine.createShaderProgram;engine.createShaderProgram=function(c,v,...r){return make.call(this,c,Near.sure(v),...r)}};
Near.sure=v=>{const e=v.lastIndexOf('}');if(!/uniform[^;]*\bviewProjection\b|\{[^}]*\bmat4 viewProjection\b/.test(v)||!/gl_Position\s*=/.test(v)||e<v.lastIndexOf('void main')||/gl_Position\s*\.z|projection\[3\]/.test(v))return v; // (glow of lamps, and the headset's own way in vr.js)
  return v.slice(0,e)+`
{vec3 nW=vec3(viewProjection[0][3],viewProjection[1][3],viewProjection[2][3]);float nL=dot(nW,nW);if(nL>.5){float nA=dot(vec3(viewProjection[0][2],viewProjection[1][2],viewProjection[2][2]),nW)/nL;gl_Position.z=gl_Position.w*nA+(viewProjection[3][2]-nA*viewProjection[3][3]);}}
`+v.slice(e)};
// Two surfaces in exactly the same place fight over which one is seen, and the picture shimmers. Where a face lies flat on another that looks different, the smaller of
// the two is moved out by a centimetre (a window on its wall, a plate on a girder). It works on the finished corners, so no model has to know about it.
const UNSTICK={on:true,gap:.01,n:0};
function unstick(P,N,C,I,T){
  const L=I.length;if(!UNSTICK.on||L<12||L>4e5)return; // (a mesh larger than that would hold up the ride for half a second)
  const F=[],G=new Map(),lim=.006;
  for(let k=0;k<L;){const s=k,a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z);k+=3;const nx=N[a],ny=N[a+1],nz=N[a+2];
    while(k<L&&I[k]*3===a&&I[k+1]===I[k-1]&&N[I[k+2]*3]===nx&&N[I[k+2]*3+1]===ny&&N[I[k+2]*3+2]===nz)k+=3; // a fan of triangles is one face
    if(l<2e-3)continue;const q=(x*nx+y*ny+z*nz<0?-1:1)/l;x*=q;y*=q;z*=q;if(x*nx+y*ny+z*nz<.9)continue; // round things are left alone
    const v=[a];for(let i=s;i<k;i+=3){if(i===s)v.push(I[i+1]*3);v.push(I[i+2]*3)}
    const X=Math.abs(x),Y=Math.abs(y),Z=Math.abs(z),ax=X>=Y&&X>=Z?0:Y>=Z?1:2,g=ax?0:1,h=ax===2?1:2;let u0=1e9,u1=-1e9,w0=1e9,w1=-1e9,A=0;
    for(let i=0;i<v.length;i++){const p=v[i],r=v[(i+1)%v.length],u=P[p+g],w=P[p+h];if(u<u0)u0=u;if(u>u1)u1=u;if(w<w0)w0=w;if(w>w1)w1=w;A+=u*P[r+h]-P[r+g]*w}
    F.push({v,x,y,z,ax:ax*2+((ax?ax===1?y:z:x)<0?1:0),g,h,u0,u1,w0,w1,A:Math.round(Math.log(Math.abs(A)+1e-6)*500),up:0,o:F.length})}
  // floors of one house set one above the other, each wall taller than its floor: the upper one is cut off where the lower one ends, so that nothing overlaps (a centimetre is not enough far away)
  if(T){const K=new Map();for(const f of F)if(f.v.length===4&&f.ax!==2&&f.ax!==3&&Math.abs(f.y)<.01){const p=f.v[0],d=P[p]*f.x+P[p+2]*f.z,k=f.ax+'|'+Math.round((f.ax<2?f.w0:f.u0)*20)+'|'+Math.round(d*20);let q=K.get(k);if(!q)K.set(k,q=[]);q.push(f)}
    const Y=f=>f.ax<2?[f.u0,f.u1]:[f.w0,f.w1],X=f=>f.ax<2?[f.w0,f.w1]:[f.u0,f.u1];
    for(const q of K.values()){if(q.length<2)continue;q.sort((a,b)=>Y(a)[0]-Y(b)[0]);for(let i=1;i<q.length;i++){const lo=q[i-1],f=q[i],[a0,a1]=X(lo),[b0,b1]=X(f),top=Y(lo)[1],[y0,y1]=Y(f),r=lo.v[0],s=f.v[0];
      if(Math.abs(a0-b0)>.03||Math.abs(a1-b1)>.03||top<=y0+.005||top>=y1-.3||y0<Y(lo)[0]+.3||lo.x*f.x+lo.z*f.z<.9999||Math.abs((P[r]-P[s])*f.x+(P[r+2]-P[s+2])*f.z)>.02)continue;
      const B=f.v.filter(p=>P[p+1]<y0+.01),U=f.v.filter(p=>P[p+1]>y1-.01);if(B.length!==2||U.length!==2)continue;const t=(top-y0)/(y1-y0);
      for(const p of B){const u=U.find(e=>Math.hypot(P[e]-P[p],P[e+2]-P[p+2])<.03);if(!u)continue;const m=p/3*2,n=u/3*2;T[m]+=(T[n]-T[m])*t;T[m+1]+=(T[n+1]-T[m+1])*t;P[p+1]=top}
      if(f.ax<2)f.u0=top;else f.w0=top;UNSTICK.cut=(UNSTICK.cut||0)+1}}}
  // walls painted alike and set one above the other: the lower one goes in front, or the footing of the upper one shows halfway up the house
  const low=f=>f.ax<2?f.u0:f.ax>3?f.w0:0;F.sort((a,b)=>b.A-a.A||(T?a.ax-b.ax||Math.round((low(b)-low(a))*100):0)||a.o-b.o);
  // apart along one of a's or b's edges, seen flat
  const apart=(a,b)=>{for(const[p,q]of[[a,b],[b,a]]){const V=p.v,g=a.g,h=a.h;for(let i=0;i<V.length;i++){const m=V[i],r=V[(i+1)%V.length];let eu=P[r+h]-P[m+h],ew=P[m+g]-P[r+g];const l=Math.hypot(eu,ew);if(l<1e-4)continue;eu/=l;ew/=l;let lo=1e9,hi=-1e9,Lo=1e9,Hi=-1e9;
      for(const j of V){const d=(P[j+g]-P[m+g])*eu+(P[j+h]-P[m+h])*ew;if(d<lo)lo=d;if(d>hi)hi=d}for(const j of q.v){const d=(P[j+g]-P[m+g])*eu+(P[j+h]-P[m+h])*ew;if(d<Lo)Lo=d;if(d>Hi)Hi=d}if(Math.min(hi,Hi)-Math.max(lo,Lo)<.01)return true}}return false};
  const same=(a,b)=>{const i=a.v[0]/3,j=b.v[0]/3,p=i*4,q=j*4;if(T&&(T[i*2]!==T[j*2]||T[i*2+1]!==T[j*2+1]||Math.abs(P[i*3]-P[j*3])+Math.abs(P[i*3+1]-P[j*3+1])+Math.abs(P[i*3+2]-P[j*3+2])>.01))return false;return Math.abs(C[p]-C[q])+Math.abs(C[p+1]-C[q+1])+Math.abs(C[p+2]-C[q+2])<.03};
  const S=5;for(const f of F){const i0=Math.floor(f.u0/S),i1=Math.floor(f.u1/S),j0=Math.floor(f.w0/S),j1=Math.floor(f.w1/S),big=(i1-i0+1)*(j1-j0+1)>900,seen=new Set();if(big)continue;
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=(i*73856093^j*19349663)*6+f.ax;let q=G.get(k);if(!q)G.set(k,q=[]);
      for(let m=q.length-1,n=0;m>=0&&n<600;m--,n++){const b=q[m];if(b.x*f.x+b.y*f.y+b.z*f.z<.9995||b.u1<f.u0+.01||b.u0>f.u1-.01||b.w1<f.w0+.01||b.w0>f.w1-.01||seen.has(b))continue;
        const o=b.v[0];let near=true;for(const r of f.v){const d=(P[r]-P[o])*b.x+(P[r+1]-P[o+1])*b.y+(P[r+2]-P[o+2])*b.z;if(d>lim||d<-.0015){near=false;break}}if(!near)continue;seen.add(b);if(same(b,f)||apart(b,f))continue;f.up=Math.min(4,Math.max(f.up,b.up+1))}
      q.push(f)}}
  const done=new Set();for(const f of F)if(f.up){UNSTICK.n++;const g=f.up*UNSTICK.gap;for(const r of f.v)if(!done.has(r)){done.add(r);P[r]+=f.x*g;P[r+1]+=f.y*g;P[r+2]+=f.z*g}}}
