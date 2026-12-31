// Earthquake faults: violet lines on both maps, a violet ring round the wall of the summit tunnel where the San Andreas crosses it, and a line
// in the panel whenever a train passes over one. Where they run: FAULTS in faultlines.js (grid metres, made by tools/net/faults.py).
// This is today's knowledge drawn on a map of 1923; geologists had followed the San Andreas on foot in 1906, but most others were traced later.
'use strict';
const FAULT_C='#7b3f98';
// Recorded in the tunnel, which counts for more than the line drawn on the hill above it: metres of the ride, and the fault's name.
// The two halves were found shifted about 400 feet in from the Wrights end (santacruztrains.com, "The Earthquake of April 18, 1906").
const FAULT_IN=[[11560.6,'San Andreas Fault']];
const Faults={on:true,
  // the places where the rails cross a fault: [metres, name], worked out once from the lines on the map
  cross(line){if(this.X)return this.X;const S=2000,B=new Map(),key=(i,j)=>i*4096+j,X=[];
    for(const F of FAULTS)for(const l of F.p)for(let i=0;i+3<l.length;i+=2){const a=[l[i],l[i+1],l[i+2],l[i+3],F.n];for(let u=Math.floor(Math.min(a[0],a[2])/S);u*S<=Math.max(a[0],a[2]);u++)for(let v=Math.floor(Math.min(a[1],a[3])/S);v*S<=Math.max(a[1],a[3]);v++){const k=key(u,v);B.has(k)?B.get(k).push(a):B.set(k,[a])}}
    for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],dx=q[0]-p[0],dz=q[1]-p[1];if(q[2]<=p[2]||q[2]-p[2]>200||Math.hypot(dx,dz)>200)continue;const seen=new Set();
      for(const[x,z]of[p,q])for(const a of B.get(key(Math.floor(x/S),Math.floor(z/S)))||[]){if(seen.has(a))continue;seen.add(a);const ex=a[2]-a[0],ez=a[3]-a[1],D=dx*ez-dz*ex;if(!D)continue;const t=((a[0]-p[0])*ez-(a[1]-p[1])*ex)/D,u=((a[0]-p[0])*dz-(a[1]-p[1])*dx)/D;if(t<0||t>=1||u<0||u>1)continue;X.push([p[2]+(q[2]-p[2])*t,a[4]])}}
    const near=(g,n)=>FAULT_IN.some(f=>f[1]===n&&Math.abs(f[0]-g)<1500);
    return this.X=X.filter(c=>!near(...c)).concat(FAULT_IN).sort((a,b)=>a[0]-b[0])},
  // the fault under the train, if it is just passing over one
  at(g,line,r=45){let n=null;for(const c of this.cross(line)){if(c[0]>g+r)break;if(c[0]>=g-r)n=c[1]}return n},
  draw(x,X,Y,m,W,H,stops=[]){if(!this.on)return;const a0=x.globalAlpha;x.save();x.globalAlpha=1;x.lineJoin=x.lineCap='round';x.beginPath();const see=new Map();
    for(const F of FAULTS)for(const l of F.p){let on=false;for(let i=0;i+3<l.length;i+=2){const a=X(l[i]),b=Y(l[i+1]),c=X(l[i+2]),d=Y(l[i+3]);if(Math.max(a,c)<-20||Math.min(a,c)>W+20||Math.max(b,d)<-20||Math.min(b,d)>H+20){on=false;continue}if(!on)x.moveTo(a,b);x.lineTo(c,d);on=true;
      const u=(a+c)/2,v=(b+d)/2;if(u>0&&v>0&&u<W&&v<H){let o=see.get(F.n);if(!o)see.set(F.n,o=[]);o.push([u,v,l])}}}
    const wide=m<.02;x.strokeStyle='#fff8e4';x.lineWidth=wide?3:4.5;x.stroke();x.setLineDash(wide?[]:[9,4]);x.strokeStyle=FAULT_C;x.lineWidth=wide?1.4:2;x.stroke();x.setLineDash([]);
    x.font='italic 700 12px "Zilla Slab",Georgia,serif';x.textAlign='center';x.textBaseline='middle';const used=[];
    // each name lies along its line, where it is clear of the stations, whose own names stand mostly to their right
    const S=stops.map(p=>[X(p.x),Y(p.z)]).filter(p=>p[0]>-90&&p[1]>-9&&p[0]<W+9&&p[1]<H+9);
    for(const[n,C]of see){const w=x.measureText(n).width;let o=null,best=-1e9;for(let i=0,e=Math.max(1,Math.floor(C.length/60));i<C.length;i+=e){const[u,v]=C[i];if(u<w*.45||u>W-w*.45||v<20||v>H-20)continue;let r=70;for(const s of S)r=Math.min(r,Math.max(Math.abs(s[0]+25-u)-25,0)+Math.abs(s[1]-v));for(const k of used)r=Math.min(r,Math.hypot(k[0]-u,k[1]-v)*.7);const q=r-Math.hypot(u-W/2,v-H/2)*.04;if(q>best){best=q;o={u,v,l:C[i][2]}}}if(!o)continue;
      let p=null,q=null;for(let i=0;i+1<o.l.length;i+=2){const a=X(o.l[i]),b=Y(o.l[i+1]);if(Math.hypot(a-o.u,b-o.v)>w*.6)continue;p??=[a,b];q=[a,b]}
      let t=p&&q&&(p[0]!==q[0]||p[1]!==q[1])?Math.atan2(q[1]-p[1],q[0]-p[0]):-.9;if(t>Math.PI/2)t-=Math.PI;if(t<-Math.PI/2)t+=Math.PI;
      const c=Math.abs(Math.cos(t))*w/2+8,s=Math.abs(Math.sin(t))*w/2+8,u=o.u+Math.sin(t)*10,v=o.v-Math.cos(t)*10;if(u<c||u>W-c||v<s||v>H-s||used.some(k=>Math.hypot(k[0]-u,k[1]-v)<Math.max(34,(k[2]+w)*.32)))continue;used.push([u,v,w]);
      x.save();x.translate(u,v);x.rotate(t);x.lineWidth=3.5;x.strokeStyle='#fff8e4';x.strokeText(n,0,0);x.fillStyle=FAULT_C;x.fillText(n,0,0);x.restore()}
    x.restore();x.globalAlpha=a0},
  // a button beside each map; the choice is kept
  buttons(st){try{this.on=localStorage.getItem('ride-faults')!=='0'}catch(e){}const A=[],css=document.createElement('style');
    css.textContent='#pmapb .mr .flt{font-size:15px;padding:2px 10px}body:not(.sm) #mapbox .flt{position:absolute;right:0;bottom:36px}@media(hover:hover){body:not(.sm) #mapbox:not(:hover):not(:focus-within) .flt{opacity:0}}';document.head.append(css);
    for(const q of['#mapbox .mr:last-of-type','#pmapb .mr']){const r=document.querySelector(q);if(!r)continue;const b=document.createElement('button');b.className='flt';b.textContent='Faults';b.title='Show the earthquake faults';b.setAttribute('aria-label','Show the earthquake faults');b.setAttribute('aria-pressed',this.on);
      r.insertBefore(b,r.querySelector('#mhide'));A.push(b);
      b.onclick=()=>{this.on=!this.on;try{localStorage.setItem('ride-faults',this.on?'1':'0')}catch(e){}A.forEach(o=>o.setAttribute('aria-pressed',this.on));st.map.key='';st.map.draw();if(st.map.more)st.map.more()}}}
};
{const paper=RouteMap.prototype.paper;RouteMap.prototype.paper=function(x,X,Y,m,cx,cz,W,H,d){paper.call(this,x,X,Y,m,cx,cz,W,H,d);Faults.draw(x,X,Y,m,W,H,this.flatStops??=(this.stops||[]).map(q=>this.pos(q.s)))}}
// The ring in the tunnel belongs to the ? markers and goes out with them.
{const make=Marks.prototype.make;Marks.prototype.make=function(w){const o=make.call(this,w),P=w.part;o.R=[];for(const[g]of FAULT_IN){const s=g-P.base,L=w.line;if(!w.tuns.some(t=>s>t[0]&&s<t[1]))continue;
      const arch=[[-2.24,.05],[-2.24,3.4],[-1.5,5.1],[1.5,5.1],[2.24,3.4],[2.24,.05]]; // just inside the timbers
      const row=e=>{const p=L.at(s+e);return arch.map(([u,v])=>new BABYLON.Vector3(p.x+p.tz*u,p.y+v,p.z-p.tx*u))},m=BABYLON.MeshBuilder.CreateRibbon('fault',{pathArray:[row(-.3),row(.3)],sideOrientation:2},w.sc),a=new BABYLON.StandardMaterial('fault',w.sc);
      a.disableLighting=true;a.emissiveColor=BABYLON.Color3.FromHexString('#b06fd0');a.fogEnabled=false;m.material=a;m.isPickable=false;m.setEnabled(false);o.R.push(m)}return o};
  const set=Marks.prototype.set;Marks.prototype.set=function(w){for(const m of this.R||[])m.dispose(false,true);set.call(this,w);this.R=w.markSet.R||[]};
  const step=Marks.prototype.step;Marks.prototype.step=function(cam){step.call(this,cam);const v=!!(this.on&&this.st.run&&!this.st.busy&&!this.st.cut);for(const m of this.R||[])if(m.isEnabled()!==v)m.setEnabled(v)}}
// ? markers where the rails cross a fault. `in`: a marker inside a tunnel, at this metre of the ride.
{const Q=['USGS, 1906 earthquake','https://earthquake.usgs.gov/earthquakes/events/1906calif/18april/historical_lp.php'],ST='https://www.santacruztrains.com/2020/11/events-the-earthquake-of-April-18-1906.html';
const T='The San Andreas Fault crosses the tunnel here, about 400 feet in from the Wrights end. In the earthquake of April 18, 1906 the two halves slid past each other. People who measured it then said between three and a half and five feet; the Geological Survey later worked out about six feet in all, most of it at this one spot. ';
MARKS.push(...[
 [[4656,3449],'San Andreas Fault, in the tunnel',{in:11560.6,u:ST,s:'Santa Cruz Trains',c:Q,h:4.1,t:T+'The violet ring is ours, to show the place. It was never there.'}],
 [[4656,3449],'San Andreas Fault, below you',{u:ST,s:'Santa Cruz Trains',c:Q,h:16,t:T+'The tunnel runs deep under this slope.'}],
 [[40633,-19030],'Sargent Fault',{u:'https://www.usgs.gov/publications/creep-sargent-fault-over-past-50-yr-alignment-arrays-implications-slip-transfer',s:'US Geological Survey',h:13,t:'A smaller neighbor of the San Andreas crosses the tracks here. Its two sides creep past each other a little every year.'}],
 [[1290,51182],'Hayward Fault at Niles',{w:'Hayward_Fault_Zone',h:14,t:'The rails cross the Hayward Fault here. It runs about 74 miles along the foot of the East Bay hills. The earthquake it made on October 21, 1868 was called the great San Francisco earthquake, until 1906.'}],
 [[14935,32252],'Hayward Fault at Alum Rock',{w:'Hayward_Fault_Zone',h:13,t:'The car to the park crosses a southern branch of the Hayward Fault here, where the hills begin.'}],
 [[-16428,74939],'Hayward Fault in Oakland',{w:'Hayward_Fault_Zone',h:13,t:'The fault runs along the foot of these hills, from San Jose to Richmond. Parts of it creep all the time and slowly bend curbs and walls.'}],
 [[-23788,86509],'Hayward Fault in Berkeley',{w:'Hayward_Fault_Zone',h:13,t:'The fault passes here on its way north from the university, where it runs right under the new football stadium of 1923. Its creep has shifted the stadium walls by 13 inches since then.'}],
 [[-29141,93570],'Hayward Fault at Richmond',{w:'Hayward_Fault_Zone',h:13,t:'The Hayward Fault crosses the car line here. Farther north, on the other side of San Pablo Bay, the Rodgers Creek Fault carries on from it.'}],
 [[10442,55007],'Calaveras Fault',{w:'Calaveras_Fault',h:14,t:'The Calaveras Fault crosses the rails near Sunol. It leaves the San Andreas near Hollister and ends at Danville, 76 miles on. Its largest known earthquake shook Morgan Hill in 1911.'}],
 [[26099,67628],'Greenville Fault',{w:'Greenville_Fault',h:14,t:'This fault at the east end of the Livermore Valley moves about 2 millimeters a year. In 1980 it made an earthquake of magnitude 5.8.'}],
].map(([g,n,o])=>({grid:g,at:g,n,...o})))}
