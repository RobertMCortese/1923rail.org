const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:480,height:300}});p.setDefaultTimeout(100000);const T=Date.now();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/error|warn/.test(m.type())&&console.log(m.type(),m.text().slice(0,300)));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto('http://127.0.0.1:'+(process.env.PORT||8124)+'/index.html'+(process.env.PART?'?part='+process.env.PART:'')+'#test');await p.waitForFunction(()=>window.ride?.ready);console.log('ready',Date.now()-T);
console.log(await p.evaluate(async()=>{const R=window.ride,W=R.world,L=W.line,F=W.flora,out=[];const P0=R.part,stopAt=P0?R.END-3:15700;
 // ride the whole line on autopilot, drawing now and then
 R.engine.setHardwareScalingLevel(4);R.begin('driver');if(P0)R.jump(15610);let t=0,mx=0,stops=[],birds=0,deer=0,n=0;const views=['driver','seat','bird','foot'];const b0=W.life;
 while(R.at()<stopAt&&t<4200){while(R.busy)await new Promise(r=>setTimeout(r,50));if(!P0&&R.part)break;R.frame(.1);t+=.1;mx=Math.max(mx,R.train.v);if(++n%900===0){R.setView(views[(n/900)%3|0]);R.scene.render()}if(R.train.v<.01&&(!stops.length||Math.abs(stops.at(-1)-R.train.s)>50))stops.push(R.train.s|0)}
 out.push(`autopilot ended at ${R.at()|0} of ${R.END|0} part ${R.part}, note ${!document.getElementById('note').hidden} after ${t|0}s, top ${(mx*2.237).toFixed(1)} mph, stops ${stops}`);
 // rail against ground
 let hi=0,bad=0;for(let s=0;s<L.len;s+=5){if(W.inT(s,5))continue;const q=L.at(s),h=W.h(q.x,q.z);if(h>q.y+.05)bad++,hi=Math.max(hi,h-q.y)}out.push(`ground above rail at ${bad} spots, worst ${hi.toFixed(2)}`);
 // trees against landmark buildings, track and wires
 let inB=0,onT=0,wire=0,tot=0;for(const N of F.near.values())for(const r of N){tot++;const k=F.kinds[r[4]],H=k.h*r[3]*r[6];if(W.noTree.some(u=>Math.hypot(u[0]-r[0],u[1]-r[2])<u[2]-5))inB++;const d=W.s2(W.td,r[0],r[2]);if(d<2.6)onT++;if(H>5&&d<9){const g=F.gauge(r[0],r[2]),w=g[3]>-999&&F.wireAt(g[4]);if(w){const l=(r[0]-g[0])*Math.cos(g[2])-(r[2]-g[1])*Math.sin(g[2]);if(Math.abs(l-w[0])<1.2)wire++}}}
 out.push(`${tot} close trees; ${inB} in buildings, ${onT} on track, ${wire} with trunks in the wires`);
 const T=W.town_;let rd=0,hs=0;for(const N of F.near.values())for(const r of N){if(W.s2(W.rd,r[0],r[2])<0)rd++;if(W.houses.some(u=>Math.abs(u[0]-r[0])<5&&Math.abs(u[1]-r[2])<5))hs++}out.push(`trees on roads ${rd}, in houses ${hs}; houses ${T.list.length}, fields ${W.life.F.length}, crews ${W.life.crew.length}, min house to track ${Math.min(...T.list.map(h=>W.s2(W.td,h.x,h.z))).toFixed(1)}`);
 return out.join('\n')}));console.log('t',Date.now()-T);
await b.close()})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1)})
