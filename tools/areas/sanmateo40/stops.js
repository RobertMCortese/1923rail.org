// stand at every station of one landscape and list what is wrong: node stops.js PART PORT
const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:900,height:560}});p.setDefaultTimeout(100000);p.on('pageerror',e=>console.log('ERR',(e.stack||e.message).slice(0,300)));
await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({path:'/tmp/w/t/node_modules/babylonjs/babylon.js',contentType:'text/javascript'}));await p.route('**/fonts.googleapis.com/**',r=>r.abort());const k=+process.argv[2];
await p.goto('http://127.0.0.1:'+process.argv[3]+'/index.html?part='+(k+1)+'#test');await p.waitForFunction(()=>window.ride?.ready);
console.log(k,await p.evaluate(k=>{const R=window.ride,W=R.world,L=W.line,T=W.town_,out=[];
 for(const q of W.depots){const s=q.s,p=L.at(s),o=L.off(s,q.side*4);out.push([q.name,s|0,q.side,'ground-track',(W.h(o[0],o[2])-p.y).toFixed(2),'sea',(p.y).toFixed(1)].join(' '))}
 // anything claimed that stands on the rails, or roads that lie along them
 let hit=0,ex=[];const tr=[];for(let i=0;i<L.n;i++)if(!W.inT(i*L.st,0))tr.push([L.x[i],L.z[i],i*L.st]);const g=new Map();for(const t of tr){const a=(t[0]/20|0)+','+(t[1]/20|0);(g.get(a)||g.set(a,[]).get(a)).push(t)}
 for(const c of T.boxes||[]){let m=1e9,w=0;const R0=Math.hypot(c[3],c[4])+6;for(let i=(c[0]-R0)/20|0;i<=((c[0]+R0)/20|0);i++)for(let j=(c[1]-R0)/20|0;j<=((c[1]+R0)/20|0);j++)for(const t of g.get(i+','+j)||[]){const dx=t[0]-c[0],dz=t[1]-c[1],u=Math.abs(dx*Math.cos(c[2])-dz*Math.sin(c[2])),v=Math.abs(dx*Math.sin(c[2])+dz*Math.cos(c[2])),d=Math.hypot(Math.max(0,u-c[3]),Math.max(0,v-c[4]));if(d<m){m=d;w=t[2]}}if(m<2.4){hit++;if(ex.length<6)ex.push([w,c[5]||'',c[3],c[4],m.toFixed(1)].join('/'))}}
 return out.join('\n')+'\nboxes '+(T.boxes||[]).length+' on rails '+hit+' '+ex.join(' ')+'\nlost '+(W.sitesLost||[]).join(',')+' dropped '+JSON.stringify(T.dropped)},k));await b.close()})().catch(e=>{console.log(String(e).slice(0,400));process.exit(1)})
