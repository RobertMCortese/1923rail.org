const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:480,height:640}});p.setDefaultTimeout(45000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,300)));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto('http://127.0.0.1:8124/index.html');await p.waitForSelector('#go:not([disabled])');await p.evaluate(()=>window.ride.engine.setHardwareScalingLevel(6));await p.click('#go');await p.waitForTimeout(2500);
const S=()=>p.evaluate(()=>{const R=window.ride;return[R.at()|0,R.part,R.busy,R.scene.meshes.length,R.scene.materials.length,R.scene.textures.length,R.scene.lights.length,document.getElementById('where').textContent,document.getElementById('wait').hidden].join(' ')});
console.log(await S());for(const n of[5,1,9]){const t=Date.now();await p.evaluate(n=>document.getElementById('stop'+n).click(),n);await p.waitForFunction(()=>!window.ride.busy,null,{timeout:60000});await p.waitForTimeout(800);console.log('stop',n,Date.now()-t,await S())}
await b.close()})().catch(e=>{console.log(String(e).slice(0,500));process.exit(1)})
