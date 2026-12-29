// dirt.js PORT OUT FROM TO [town.js] : ground above the rails, every landscape FROM..TO (1-based); stops before the ground is drawn
const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');const fs=require('fs');
(async()=>{const[port,out,a,b,town]=process.argv.slice(2);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:200,height:120}});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());
if(town)await p.route('**/town.js*',r=>r.fulfill({path:town,contentType:'text/javascript'}));
await p.route('**/main.js*',async r=>{const s=await(await r.fetch()).text();const m='  const at=()=>base+(train?train.s:0);';if(!s.includes(m))throw 1;r.fulfill({contentType:'text/javascript',body:s.replace(m,`window.AUD=async(k,T)=>{const[a,b,c]=await land(k);const px=[await pixels(a),await pixels(b),await pixels(c)];const w=new World(sc,D[k],px[0],px[1],px[2],PARTS[k],TOWN[k]);try{await w.build(async t=>{if(t.includes(T))throw'stop'})}catch(e){if(e!=='stop')throw e}D[k]=null;return w};\n`+m)})});
await p.goto(`http://localhost:${port}/?part=1#test`);await p.waitForFunction('window.ride&&ride.ready',null,{timeout:80000});
for(let k=+a;k<=+b;k++){const t=Date.now();const r=await p.evaluate(async k=>{try{const w=await AUD(k-1,'Shaping the hills'),o=[];
[[w.line,0,w.part.electric],...w.steam.map((q,i)=>[q.L,i+1,q.el])].forEach(([L,id,el])=>{let run=null;for(let s=0;s<L.len;s+=2){if(!id&&w.inT(s,3)||World.street.thru(w,s,6))continue;const p=L.at(s);let m=-9,at=0;for(const l of[-1.2,-.7,0,.7,1.2]){const x=p.x+p.tz*l,z=p.z-p.tx*l;if(x<8||z<8||x>w.X1-8||z>w.Z1-8)continue;const c=w.d.cell;if(w.hole[(z/c|0)*w.d.nx+(x/c|0)])continue;const d=w.h(x,z)-p.y;if(d>m){m=d;at=l}}
if(m>.12){if(run&&s-run[2]<=8){run[2]=s;if(m>run[3])run[3]=+m.toFixed(2)}else o.push(run=[id,s,s,+m.toFixed(2),el?1:0])}}});
return{k,key:w.part.key,o}}catch(e){return{k,err:String(e.message||e).slice(0,200)}}},k);fs.appendFileSync(out,JSON.stringify(r)+'\n')}
await br.close()})().catch(e=>{console.log(String(e.message).slice(0,300));process.exit(1)})
