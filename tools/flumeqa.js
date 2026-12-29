const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:320,height:200}});p.setDefaultTimeout(100000);p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());await p.goto('http://127.0.0.1:8125/index.html#test');await p.waitForFunction(()=>window.ride?.ready);
console.log(await p.evaluate(()=>{const W=ride.world,T=W.town_,F=T.flumePath,o=[];const D=(x,z)=>Math.min(...F.map(f=>Math.hypot(f[0]-x,f[1]-z)));
o.push('house keys '+Object.keys(T.list[0]));const near=T.list.map(h=>[D(h.x,h.z),h.kind??h.k,h.x|0,h.z|0]).sort((a,b)=>a[0]-b[0]).slice(0,6);o.push('nearest houses '+JSON.stringify(near));
o.push('landmark houses '+JSON.stringify(W.houses.map(h=>[D(h[0],h[1]),h[0]|0,h[1]|0]).sort((a,b)=>a[0]-b[0]).slice(0,6)));
o.push('noTree '+JSON.stringify(W.noTree.map(h=>[+(D(h[0],h[1])-h[2]).toFixed(1),h[0]|0,h[1]|0,h[2]]).sort((a,b)=>a[0]-b[0]).slice(0,8)));
o.push('depots '+W.depots.map(q=>{const a=W.line.at(q.s);return q.name+' '+q.side+' '+D(a.x,a.z).toFixed(0)}));
let hits=0,ex=[];const V=BABYLON.Vector3; // cast rays along the box against every building mesh
const ms=ride.scene.meshes.filter(m=>!/ground|terrain|flume|road|creek|far|sky|grass|leaf|tree|shaft|smoke|rock|land$/i.test(m.name)&&m.getTotalVertices()>0);
const wall=ms.filter(m=>/wall|house|roof|trim|depot|tank|fence|bridge/i.test(m.name));o.push('mesh kinds '+[...new Set(ms.map(m=>m.name))].join(' ').slice(0,700));
const all=ride.scene.meshes.filter(m=>/^land(walls|roofs|trim)$|depot|tank/i.test(m.name));for(const m of all){m.isPickable=true;m.computeWorldMatrix(true)}
for(let i=0;i+1<F.length;i++){const a=new V(F[i][0],F[i][2]+.4,F[i][1]),e=new V(F[i+1][0],F[i+1][2]+.4,F[i+1][1]),d=e.subtract(a),L=d.length();const r=new BABYLON.Ray(a,d.scale(1/L),L);for(const m of all){const h=r.intersectsMesh(m,true);if(h.hit){hits++;ex.push([m.name,F[i][0],F[i][1]])}}}
o.push('flume passes through landmark meshes ('+all.length+' tested): '+hits+' '+JSON.stringify(ex.slice(0,5)));
const old=null;for(let i=0;i<F.length;i++)if(T.under[i]&&!T.under[i-1]){const g=W.h(F[i][0],F[i][1]);o.push(`under road at ${F[i][0]|0},${F[i][1]|0}: ground over flume lid ${(g-F[i][2]-.7).toFixed(2)}`)}
for(const r of T.roads)r.P.forEach((q,i)=>{for(const f of F)if(Math.hypot(f[0]-q[0],f[1]-q[1])<3.5){o.push(`${r.k} at ${q[0]|0},${q[1]|0} deck over flume lid ${(r.y[i]-f[2]-.7).toFixed(2)}`);break}});let tr=0;for(const N of W.flora.near.values())for(const r of N){if(D(r[0],r[2])>4)continue;for(let i=0;i+1<F.length;i++){const a=F[i],b=F[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((r[0]-a[0])*dx+(r[2]-a[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(a[0]+dx*t-r[0],a[1]+dz*t-r[2])<1.2){tr++;break}}};o.push('trees in flume '+tr);
const c=F.map(f=>f[2]-W.h(f[0],f[1])).sort((a,b)=>a-b);o.push('clear '+[0,.05,.5,.95,1].map(q=>c[Math.min(c.length-1,q*c.length|0)].toFixed(1)));
return o.join('\n')}));await b.close()})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1)})
