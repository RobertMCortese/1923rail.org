const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:390,height:780},hasTouch:true,isMobile:true});p.setDefaultTimeout(100000);const T=Date.now();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/error/.test(m.type())&&console.log(m.text().slice(0,300)));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto('http://127.0.0.1:8124/index.html#test');await p.waitForFunction(()=>window.ride?.ready);
await p.evaluate(()=>{const R=ride;R.begin('driver');R.jump(9000);R.frame(.016,true);R.hud();R.scene.render();R.scene.render()});await p.screenshot({path:'/tmp/w/m1.png'});
await p.click('#gopen',{timeout:5000}).catch(()=>p.click('.gbtn'));for(const g of['low','medium','high','ultra']){await p.click(`[data-g=${g}]`);const r=await p.evaluate(()=>{const R=ride;R.frame(.016,true);R.scene.render();const m=R.scene.getActiveMeshes();let t=0;for(let i=0;i<m.length;i++){const q=m.data[i];t+=q.getTotalIndices()/3*(q.thinInstanceCount||1)}return[R.graphics().mode,R.graphics().near,R.world.flora.nearR,R.far,R.engine.getHardwareScalingLevel().toFixed(2),m.length,t|0].join(' ')});console.log(r)}
await p.click('[data-g=medium]');await p.click('#gmore');await p.evaluate(()=>{ride.scene.render()});await p.screenshot({path:'/tmp/w/m2.png'});
console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth+' '+innerWidth));
// deer and birds
console.log(await p.evaluate(()=>{const R=ride,l=R.world.life;return JSON.stringify(Object.fromEntries(Object.entries(l.kinds).map(([k,v])=>[k,l.all.filter(a=>a.k===k||a.kind===k).length])))+' keys '+Object.keys(l.all[0]).join()+' birds '+Object.keys(l).join()}));
console.log('t',Date.now()-T);await b.close()})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1)})
