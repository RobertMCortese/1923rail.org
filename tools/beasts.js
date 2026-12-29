const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:480,height:300}});p.setDefaultTimeout(100000);p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto('http://127.0.0.1:8124/index.html#test');await p.waitForFunction(()=>window.ride?.ready);
console.log(await p.evaluate(()=>{const R=ride,l=R.world.life,L=R.world.line,o=[];R.begin('driver');const S0=l.startle.bind(l);let n=0,k=0;l.startle=(p,c,a)=>{n++;k+=c;S0(p,c,a)};
 const near=a=>{let m=1e9,s=0;for(let i=0;i<L.len;i+=5){const q=L.at(i),d=Math.hypot(q.x-a.x,q.z-a.z);if(d<m){m=d;s=i}}return[s,m]};const A=l.all.filter(a=>a.k==='deer'||a.k==='buck');
 for(const a of A.slice(0,4)){const[s,d]=near(a);R.jump(Math.max(60,s-150));R.train.v=8;a.up=0;let mx=0,yaw=0;for(let i=0;i<260;i++){R.frame(.05);if(a.up>mx){mx=a.up;yaw=a.yaw}}o.push(`${a.k} at ${s} (${d|0} m off): head up ${mx.toFixed(2)}, turned ${yaw.toFixed(2)}`);R.jump(Math.max(60,s-20));SURF.horn=SURF.t;const x=a.x,z=a.z;for(let i=0;i<50;i++)R.frame(.05);o.push(` whistle: moved ${Math.hypot(a.x-x,a.z-z).toFixed(1)} m`)}
 n=k=0;R.jump(5200);R.train.v=8;for(let i=0;i<9000;i++)R.frame(.05);o.push(`birds: ${n} startles, ${k} birds from 5200 to ${R.train.s|0}`);return o.join('\n')}));await b.close()})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1)})
