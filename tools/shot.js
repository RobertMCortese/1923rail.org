// usage: node shot.js "name:expr" ... ; each expr runs, then one frame is drawn and saved
const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const[w,h]=(process.env.SZ||'1200x750').split('x').map(Number),p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(75000);
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/error/.test(m.type())&&console.log(m.text().slice(0,400)));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
const t=Date.now();await p.goto('http://127.0.0.1:'+(process.env.PORT||8124)+'/index.html'+(process.env.PART?'?part='+process.env.PART:'')+'#test');await p.waitForFunction(()=>window.ride?.ready,null,{timeout:75000});console.log('ready',Date.now()-t);
await p.evaluate(require('fs').readFileSync('/work/cam.js','utf8'));for(const a of process.argv.slice(2)){const i=a.indexOf(':'),n=a.slice(0,i);const r=await p.evaluate(async e=>{const R=window.ride;const v=await eval(e);R.frame(.016,true);R.hud();R.scene.render();R.scene.render();const m=R.scene.getActiveMeshes();let t=0;for(let i=0;i<m.length;i++){const q=m.data[i];t+=q.getTotalIndices()/3*(q.thinInstanceCount||1)}return[v===undefined?'':String(v).slice(0,500),'meshes',m.length,'tris',Math.round(t)].join(' ')},a.slice(i+1));console.log(n,r);await p.screenshot({path:`${process.env.OUT||'/tmp/w/'}r_${n}.png`})}
await b.close()})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1)})
