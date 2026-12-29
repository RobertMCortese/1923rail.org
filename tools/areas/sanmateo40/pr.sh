# pr.sh PART JS : prints JS result
PORT=${3:-8541}; cd /work/ride; python3 -m http.server $PORT >/dev/null 2>&1 & SP=$!; sleep 1; cat > /tmp/w/pr$PORT.js <<E2
const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:600,height:400}});p.setDefaultTimeout(80000);p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto('http://127.0.0.1:$PORT/index.html?part=$1#test');await p.waitForFunction(()=>window.ride?.ready);
console.log(JSON.stringify(await p.evaluate(process.argv[2])));await b.close()})().catch(e=>{console.log(String(e).slice(0,500));process.exit(1)})
E2
timeout 100 node /tmp/w/pr$PORT.js "$2"; kill $SP
