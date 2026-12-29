// node stress.js PORT START: dropped halfway, not ready in time, turned round, and memory after many crossings
const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc','--enable-precise-memory-info']}),p=await b.newPage({viewport:{width:200,height:130}});p.setDefaultTimeout(150000);p.on('pageerror',e=>console.log('ERR',(e.stack||e.message).slice(0,500)));p.on('console',m=>(m.type()==='error'||m.text().startsWith('>>'))&&!/ERR_FAILED/.test(m.text())&&console.log(m.text().slice(0,600)));
await p.route('**/fonts.googleapis.com/**',r=>r.abort());const part=+process.argv[3];await p.goto('http://127.0.0.1:'+process.argv[2]+'/index.html?part='+(part+1)+'#test');await p.waitForFunction(()=>window.ride?.ready);
await p.evaluate(async part=>{const T0=performance.now(),say=(...a)=>{gc();const s=ride.scene;console.log('>>',((performance.now()-T0)/1000).toFixed(0)+'s',...a,'| part',ride.part,'heap',performance.memory.usedJSHeapSize/1e6|0,'meshes',s.meshes.length,'mats',s.materials.length,'tex',s.textures.length,'nodes',s.transformNodes.length,'geo',s.geometries.length,'cams',s.cameras.length,'hidden',s.meshes.filter(m=>m.layerMask===SL.bit).length)};
 const tick=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)}),wait=()=>document.getElementById('wait').hidden?'no screen':'SCREEN';
 const spin=async(ok,max=60000,hold=1)=>{const t=performance.now();while(!ok()&&performance.now()-t<max){if(hold){ride.train.v=0;ride.train.throttle=0}if(!ride.busy)ride.frame(.016);ride.slice(30);await tick()}};
 const edge=D=>D>0?PARTS[ride.part].end:PARTS[ride.part].from-(LOOPY(ride.part)?90:18),LOOPY=k=>PARTS[k].base<2e5&&k<17;
 const put=(D,m)=>{ride.train.dir=ride.dir=D;ride.train.s=edge(D)-PARTS[ride.part].base-D*m;ride.train.place()};
 ride.setAuto(false);ride.begin('driver');await new Promise(r=>ride.jump(PARTS[part].end-300,r));ride.smooth=true;say('start');
 // 1 dropped halfway by a jump somewhere else
 {const t=performance.now();await spin(()=>performance.now()-t>4000);say('halfway, making',!!ride.making);const go=async g=>{await new Promise(r=>ride.jump(g,r));while(ride.busy)await new Promise(r=>setTimeout(r,20))};const f=ride.part>3?ride.part-3:ride.part+4;await go(PARTS[f].end-300);say('jumped away',wait());await go(PARTS[part].end-300);say('back',wait())}
 // 2 at the boundary before it is ready
 {const t=performance.now();await spin(()=>performance.now()-t>3000);const k=ride.part;put(1,.05);ride.train.v=10;ride.frame(.016);say('too early:',wait(),'busy',ride.busy);const u=performance.now();while((ride.busy||ride.part===k)&&performance.now()-u<60000)await new Promise(r=>setTimeout(r,20));say('got there',wait(),(performance.now()-u|0)+' ms')}
 // 3 to and fro
 for(const D of[1,-1,-1,1,1]){if(performance.now()-T0>100000)break;put(D,300);const k=ride.part;await spin(()=>ride.making?.ready);const ok=ride.making?.ready;put(D,.05);ride.train.v=10;ride.frame(.016);const w=wait(),q=ride.part;await spin(()=>!ride.slice(30),8000);say('over',D,k,'to',q,'ready',ok,w)}
},part);await b.close()})().catch(e=>{console.log(String(e).slice(0,400));process.exit(1)})
