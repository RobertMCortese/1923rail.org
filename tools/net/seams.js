// seams.js PORT OUT KEY,KEY.. : open seams between the painted wall panels of buildings, for a whole landscape at once. Lists the widest; exit code 2 if there are any. PORT serves a copy of site/.
// How: every upright side of a wall panel must touch another panel (or stand alone, a metre and a half or more from the next in the same wall). A gap of 1 cm to 1.5 m is an open seam.
const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright'),fs=require('fs');
const find=`
var SEAMS=[],SEAMN='';{const M=Geo.prototype.mesh;Geo.prototype.mesh=function(n,...a){SEAMN=n;return M.call(this,n,...a)};const old=unstick;unstick=function(P,N,C,I,T){old(P,N,C,I,T);if(!T||I.length<12||SEAMN==='shopfronts')return; // (shop fronts of separate shops may stand a foot apart)
const E=[],G=new Map(),K=(x,z)=>Math.floor(x/2)*8192+Math.floor(z/2),done=new Set();
for(let i=0;i<I.length;i+=3){const a=I[i];if(done.has(a)||Math.abs(N[a*3+1])>.05)continue;done.add(a);const v=[a,I[i+1],I[i+2]];for(let j=i+3;j<I.length&&I[j]===a;j+=3)v.push(I[j+2]);if(v.length<4)continue;const nx=N[a*3],nz=N[a*3+2];
for(let k=0;k<v.length;k++){const p=v[k]*3,q=v[(k+1)%v.length]*3;if(Math.hypot(P[p]-P[q],P[p+2]-P[q+2])>.02||Math.abs(P[p+1]-P[q+1])<1)continue;let mx=0,mz=0;for(const e of v){mx+=P[e*3]/v.length;mz+=P[e*3+2]/v.length}const e={x:P[p],z:P[p+2],y0:Math.min(P[p+1],P[q+1]),y1:Math.max(P[p+1],P[q+1]),nx,nz,s:Math.sign((P[p]-mx)*nz-(P[p+2]-mz)*nx)};E.push(e);const g=K(e.x,e.z);let l=G.get(g);if(!l)G.set(g,l=[]);l.push(e)}}
for(const e of E){let best=9,shut=false;const cx=Math.floor(e.x/2),cz=Math.floor(e.z/2);for(let i=-1;i<2&&!shut;i++)for(let j=-1;j<2&&!shut;j++)for(const o of G.get((cx+i)*8192+cz+j)||[]){if(o===e||Math.min(o.y1,e.y1)-Math.max(o.y0,e.y0)<.8)continue;const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz);if(d<.012){if(o.nx*e.nx+o.nz*e.nz<-.99||(o.nx===e.nx&&o.nz===e.nz&&o.s===e.s))continue;shut=true;break}
const out=dx*e.nx+dz*e.nz,along=(dx*e.nz-dz*e.nx)*e.s;if(Math.abs(out)<.012&&o.nx*e.nx+o.nz*e.nz>.99999&&o.s===-e.s&&along>.012&&along<1.5&&along<best)best=along}
if(!shut&&best<9)SEAMS.push([+best.toFixed(3),+e.x.toFixed(1),+e.y0.toFixed(1),+e.z.toFixed(1),SEAMN])}}}
`;
(async()=>{const[port,out,keys]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});let bad=0;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const key of keys.split(',')){const p=await b.newPage({viewport:{width:200,height:120}});p.setDefaultTimeout(140000);p.on('pageerror',e=>console.log('ERR',key,e.message.slice(0,200)));await p.route('**/fonts.g*/**',r=>r.abort());
await p.route('**/depth.js*',async r=>r.fulfill({contentType:'text/javascript',body:(await(await r.fetch()).text())+find}));
const n=/^#\d+$/.test(key)?+key.slice(1):await(async()=>{await p.goto(`http://127.0.0.1:${port}/ride.html?part=1#test`,{waitUntil:'commit'});await p.waitForFunction('typeof PARTS!=="undefined"');return p.evaluate(k=>PARTS.findIndex(q=>q.key===k)+1||(k==='1'||k==='2'?+k:0),key)})();
if(!n){console.log(key,'is not in parts.js');bad=1;continue}
await p.goto(`http://127.0.0.1:${port}/ride.html?part=${n}#test`);await p.reload();await p.waitForFunction('window.ride&&ride.ready');
const s=await p.evaluate(()=>SEAMS.sort((a,b)=>b[0]-a[0]));fs.writeFileSync(`${out}/${key}.json`,JSON.stringify(s));console.log(key,s.length?s.length+' open seams, widest '+s.slice(0,4).map(q=>q[0]+' m at x '+q[1]+' z '+q[3]+' '+q[4]).join('; '):'no open seams');if(s.length)bad=2;await p.close()}
await b.close();process.exitCode=bad})().catch(e=>{console.log(String(e.message).slice(0,300));process.exit(1)});
