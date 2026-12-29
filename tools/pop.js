const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:480,height:300}});p.setDefaultTimeout(100000);p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto(`http://127.0.0.1:${process.argv[2]}/index.html#test`);await p.waitForFunction(()=>window.ride?.ready);
console.log(process.argv[2],await p.evaluate(async()=>{const R=ride,out=[];const c=document.createElement('canvas');c.width=240;c.height=150;const x=c.getContext('2d',{willReadFrequently:true}),cv=R.engine.getRenderingCanvas();SURF.wind=0;
for(const[v,s0]of[['bird',5200],['bird',9000]]){R.begin(v);R.jump(s0);R.setView(v);R.train.v=0;if(R.smoke)R.smoke=0;let prev=null,D=[];
 for(let i=0;i<26;i++){R.train.s=s0+i*1.0;R.frame(.0001,true);R.scene.render();x.drawImage(cv,0,0,240,150);const d=x.getImageData(0,0,240,150).data;if(prev){let n=0;for(let k=0;k<d.length;k+=4)n+=Math.abs(d[k+1]-prev[k+1]);D.push(n/36000)}prev=d}
 const S=[...D].sort((a,b)=>a-b),med=S[S.length>>1];out.push(`${v} ${s0}: typical change ${med.toFixed(1)}, biggest jump ${S.at(-1).toFixed(1)}, ratio ${(S.at(-1)/med).toFixed(2)}`)}
return out.join('\n')}));await b.close()})().catch(e=>{console.log(String(e).slice(0,600));process.exit(1)})
