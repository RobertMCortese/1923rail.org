// Public clocks tell the ride's own 1923 time (SKY.h), and are heard only where a source says they were.
// While a building is drawn: g.dial(r,x,y,z,nx,nz,o) puts working hands on a dial of radius r whose face is at x,y,z and looks along nx,nz,
//   with twelve marks unless o.bare; o.c is the color. g.ring('siren'|'hour',x,y,z) puts the clock's sound there.
// The hands are one small mesh per building, a child of it, and move once a minute of the ride's time.
// Ferry Building: a siren at 8:00, 12:00 and 4:30 from 1918 to 1972 (Bay Crossings, August 2000); its chimes came later.
// San Jose post office: the Nels Johnson clock of 1908 struck the hours on its bell until the early 1970s (shomler.com/other/clocktower).
// Nothing was found for the others, so they are silent.
{const G=Geo.prototype,live=Geo.clocks=new Set(),AT={siren:[8,12,16.5]};
const spot=(g,x,y,z)=>{const p=BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(x,y,z),g.m||BABYLON.Matrix.Identity());return[p.x,p.y,p.z]};
// a flat bar in the plane of a dial, a turned clockwise from twelve as seen from the street, r0 to r1 from the middle, o in front of the face
const bar=(g,d,a,r0,r1,w0,w1,o,c)=>{const[,x,y,z,nx,nz]=d,s=Math.sin(a),k=Math.cos(a),P=(r,e)=>{const u=s*r+k*e,v=k*r-s*e;return[x+nx*o-nz*u,y+v,z+nz*o+nx*u]};g.face([P(r0,-w0),P(r1,-w1),P(r1,w1),P(r0,w0)],c,[nx,0,nz])};
G.dial=function(r,x,y,z,nx,nz,o={}){const d=[r,x,y,z,nx,nz],c=o.c||[.1,.1,.11];if(!o.bare)for(let i=0;i<12;i++)bar(this,d,i*Math.PI/6,r*(i%3?.8:.7),r*.93,r*.035,r*.035,.04,c);(this.dials??=[]).push({d,c,m:this.m?.clone()});return this};
G.ring=function(kind,x,y,z){(this.rings??=[]).push([kind,...spot(this,x,y,z)]);return this};
const hands=(D,t)=>{const g=new Geo(),h=t/60;for(const{d,c,m}of D){g.m=m;const r=d[0],T=Math.PI*2;bar(g,d,h/12*T,-.13*r,.52*r,.06*r,.045*r,.09,c);bar(g,d,h%1*T,-.16*r,.84*r,.04*r,.02*r,.14,c)}return g};
const mesh=G.mesh;G.mesh=function(name,scene,mat){const m=mesh.call(this,name,scene,mat);if(this.dials||this.rings){const K={D:this.dials||[],rings:this.rings||[],m,w:Geo.world,t:Math.floor(SKY.h*60+1e-6)};
  if(K.D.length){K.h=mesh.call(hands(K.D,K.t),'clockhands',scene,mat);K.h.parent=m}live.add(K)}return m};
const near=(a,b)=>{const d=(b-a+36)%24-12;return d>0&&d<.12}; // the clock ran on from a to b, and was not set by hand
const set=SKY.set;SKY.set=function(o){const h0=this.h,v=set.call(this,o),h=this.h,t=Math.floor(h*60+1e-6),run=near(h0,h),hit=q=>run&&(h-q+24)%24<(h-h0+24)%24;
  if(!run&&h!==h0)Geo.due=null;
  for(const K of live){if(K.m.isDisposed()){live.delete(K);continue}if(K.h&&K.t!==t){K.t=t;K.h.setVerticesData('position',new Float32Array(hands(K.D,t).p),true)}
    if(run)for(const[kind,x,y,z]of K.rings){if(kind==='hour'?hit(Math.floor(h)):AT[kind].some(hit))(Geo.due??=[]).push([kind,x,y,z,K.w,(Math.floor(h)+11)%12+1])}}
  return v};
// the sound itself, from the clock's own place; an hour bell takes the turn of the nearest church
const nature=Sound.prototype.nature;Sound.prototype.nature=function(tr,tunnel,env){const D=Geo.due;if(D){Geo.due=null;if(this.ready&&!tunnel)for(const[k,x,y,z,w,n]of D){if(w!==env.world)continue;const q=this.ear.seat?.75:1;
    if(k==='siren')this.at('siren0',x,z,4*q,4000,{y,echo:.35});else if(Math.hypot(x-this.ear.x,z-this.ear.z)<1500){this.hr=SKY.h|0;for(let i=0;i<n;i++)this.at('hour0',x,z,2.6*q,1500,{y,wait:i*3,echo:.4})}}}return nature.call(this,tr,tunnel,env)}}
