// shimmer.js PORT OUT KEY[,KEY..] [STEP=400] [FROM TO] : looks for surfaces that fight over which is in front, along the track of a landscape (its key in parts.js, such as V3)
// PORT serves a copy of site/. Writes OUT/<key>.json, and a picture with the spots in red for every bad view. Exit code 2: something shimmers.
// How: each view is drawn again with the drawing distance changed by a hair. Nothing may change. What does change would flicker in the ride and in videos.
// env SPOTS: only so many places, evenly spread, instead of STEP ; LIMIT: dots in one spot that count as bad (12) ; PRE: a script file to run in the page first (used to test this tool)
const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright'),fs=require('fs');
(async()=>{const[port,out,keys,STEP=400,FROM=0,TO=1e9]=process.argv.slice(2),LIMIT=+(process.env.LIMIT||12);fs.mkdirSync(out,{recursive:true});let bad=0;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const key of keys.split(',')){const p=await b.newPage({viewport:{width:640,height:480}});p.setDefaultTimeout(180000);p.on('pageerror',e=>console.log('ERR',key,e.message.slice(0,200)));
await p.addInitScript(()=>localStorage.setItem('ride-graphics',JSON.stringify({v:2,mode:'custom',res:100,near:200,far:3000,hills:24000,grass:0,life:0,shadow:0,sharp:8,smoke:0,leaf:0,bump:0,rays:0,wind:0,marks:0,trees:20})));
await p.route('**/fonts.g*/**',r=>r.abort());
// the ride throws its own copies of the shapes away; here they are kept, to name the surfaces
await p.route('**/surface.js*',async r=>r.fulfill({contentType:'text/javascript',body:(await(await r.fetch()).text()).replace('function freeCopies(sc){','function freeCopies(sc){return;')}));
await p.goto(`http://127.0.0.1:${port}/ride.html?part=1#test`,{waitUntil:'commit'});
await p.waitForFunction('typeof PARTS!=="undefined"');const n=/^#\d+$/.test(key)?+key.slice(1):await p.evaluate(k=>PARTS.findIndex(q=>q.key===k)+1||(k==="1"||k==="2"?+k:0),key);if(!n){console.log(key,'is not in parts.js; keys:',await p.evaluate(()=>PARTS.map(q=>q.key).join(' ')));bad=1;continue}
if(n>1)await p.goto(`http://127.0.0.1:${port}/ride.html?part=${n}#test`);await p.waitForFunction('window.ride&&ride.ready');
if(process.env.PRE)await p.evaluate(fs.readFileSync(process.env.PRE,'utf8'));
if(process.env.POST)console.log(await p.evaluate(process.env.POST));
const len=await p.evaluate(()=>ride.world.line.len),got=[];let views=0;
const AT=+process.env.SPOTS||0,all=[];if(AT)for(let i=0;i<AT;i++)all.push(Math.round(len*(i+.5)/AT));else for(let s=Math.max(+FROM,20);s<Math.min(len-20,+TO);s+=+STEP)all.push(s);
for(const s of all){const R=await p.evaluate(async([s,LIMIT])=>{const B=BABYLON,w=ride.world,sc=ride.scene,c=sc.activeCamera,cv=ride.engine.getRenderingCanvas(),L=w.line,W=cv.width,H=cv.height,o=[];
 if(w.inT(s,8))return{o,v:0};const T=ride.train;ride.auto=false;T.v=0;T.s=s;T.place?.();ride.frame(.001);const q=L.at(s),V=(a,u,l)=>{const g=L.at(Math.max(0,Math.min(L.len-1,s+a))),x=g.x+g.tz*l,z=g.z-g.tx*l;return[x,Math.max(g.y+u,w.h(x,z)+Math.min(u,6)),z]};
 const cams=[['along the track',V(-60,14,9),V(60,0,0)],['beside the track',V(-20,3,26),V(10,2,0)],['other side',V(20,3,-26),V(-10,2,0)],['from above',V(-90,75,70),V(40,0,0)],['from far off',V(-160,45,-260),V(0,3,0)]];
 const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const x=tmp.getContext('2d',{willReadFrequently:true});
 for(const[name,at,to]of cams){if(at[1]-w.h(at[0],at[2])<16&&w.town_&&!w.town_.free(at[0],at[2],0,[.3,.3]))continue; // the eye would stand inside a building
  const f=new B.Vector3(to[0]-at[0],to[1]-at[1],to[2]-at[2]);const aim=()=>{c.unfreezeProjectionMatrix?.();c.position.set(...at);c.rotationQuaternion=null;c.rotation.set(-Math.atan2(f.y,Math.hypot(f.x,f.z)),Math.atan2(f.x,f.z),0);c.fov=.9};
  const shot=z=>{aim();c.minZ=z;sc.render();x.drawImage(cv,0,0);return x.getImageData(0,0,W,H).data};shot(.25);
  const I=[.25,.25,.25,.2501,.2513,.26,.27].map(shot),N=W*H,hit=new Uint8Array(N);
  for(let k=0;k<N;k++)for(let ch=0;ch<3;ch++){const j=k*4+ch,a=I[0][j],still=Math.max(a,I[1][j],I[2][j])-Math.min(a,I[1][j],I[2][j]);if(still>20){hit[k]=0;break}const m=Math.max(a,I[3][j],I[4][j],I[5][j],I[6][j])-Math.min(a,I[3][j],I[4][j],I[5][j],I[6][j]);if(m>30)hit[k]=1}
  // dots close together are one spot
  const seen=new Uint8Array(N),spots=[];for(let k=0;k<N;k++)if(hit[k]&&!seen[k]){const st=[k],l=[];seen[k]=1;while(st.length){const a=st.pop();l.push(a);const ax=a%W,ay=a/W|0;for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const X=ax+dx,Y=ay+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const i=Y*W+X;if(hit[i]&&!seen[i]){seen[i]=1;st.push(i)}}}if(l.length>=LIMIT)spots.push(l)}
  if(!spots.length)continue;for(const m of sc.meshes)if(m.hasThinInstances)m.thinInstanceEnablePicking=true;aim();c.minZ=.25;sc.render();const dpr=ride.engine.getHardwareScalingLevel();
  const list=spots.sort((a,b)=>b.length-a.length).slice(0,6).map(l=>{const a=l[l.length>>1],r=sc.createPickingRay((a%W+.5)*dpr,((a/W|0)+.5)*dpr,B.Matrix.Identity(),c),h=sc.multiPickWithRay(r,m=>m.isEnabled()&&m.isVisible&&!m.infiniteDistance&&!/^(sky|dome|glow)/.test(m.name)).sort((a,b)=>a.distance-b.distance).slice(0,3),g=h[0]?.pickedPoint;return{dots:l.length,away:h[0]?Math.round(h[0].distance):null,where:g?[g.x,g.y,g.z].map(v=>+v.toFixed(1)):null,surfaces:h.filter(q=>q.distance-h[0].distance<.5).map(q=>q.pickedMesh.name+(q.thinInstanceIndex>=0?'#'+q.thinInstanceIndex:'')+' '+q.distance.toFixed(2)+' m'+(window.DEEP?DEEP(q):''))}});
  const roof=sc.pickWithRay(new B.Ray(new B.Vector3(...at),new B.Vector3(0,1,0),60),m=>/roof/.test(m.name));if(roof?.hit)continue; // the eye stands inside a house
  const close=list.filter(t=>!(t.away>500));if(!close.length)continue; // beyond 500 m a few dots are left: videos start their drawing farther out
  const D=x.getImageData(0,0,W,H);for(let k=0;k<N;k++){const j=k*4;for(let e=0;e<3;e++)D.data[j+e]=I[0][j+e]*.6;if(hit[k]){D.data[j]=255;D.data[j+1]=D.data[j+2]=30}}x.putImageData(D,0,0);o.push({view:name,spots:close,png:tmp.toDataURL('image/png')})}
 return{o,v:cams.length}},[s,LIMIT]);views+=R.v;
 for(const q of R.o){const f=`${key}_${s}_${q.view.replace(/ /g,'-')}.png`;fs.writeFileSync(out+'/'+f,Buffer.from(q.png.split(',')[1],'base64'));delete q.png;got.push({s,...q,picture:f});console.log(key,'at',s,'m,',q.view+':',q.spots.map(t=>t.dots+' dots '+t.surfaces.join(' / ')).join('; '))}}
fs.writeFileSync(`${out}/${key}.json`,JSON.stringify({key,step:+STEP,views,bad:got},null,1));console.log(key,(len/1000).toFixed(1)+' km,',views,'views,',got.length?got.length+' with shimmer':'none shimmers');if(got.length)bad=2;await p.close()}
await b.close();process.exitCode=bad})().catch(e=>{console.log(String(e.message).slice(0,400));process.exit(1)});
